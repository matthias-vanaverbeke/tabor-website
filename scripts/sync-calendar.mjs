// Updates src/data/sync/<team>.json from a calendar source the club is allowed to use.
// Source per team, first match wins:
//   1. a URL in CALENDAR_URL_<TEAM> (an iCal subscription link or a JSON feed)
//   2. a file in import/<team>.ics or import/<team>.json
// With no source the script does nothing. On any error it exits without touching the data files,
// so the site keeps showing the last good data.
import { readFile, writeFile, access } from 'node:fs/promises';

const TEAMS = [
  { slug: 'eerste-ploeg', env: 'CALENDAR_URL_EERSTE_PLOEG' },
  { slug: 'veteranen', env: 'CALENDAR_URL_VETERANEN' },
];
const exists = (p) => access(p).then(() => true, () => false);
const brussels = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Brussels',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
});
const unescape = (s) => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();

export function parseIcs(text) {
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n');
  const fixtures = [];
  let ev = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') ev = {};
    else if (line === 'END:VEVENT') {
      if (ev?.date && ev.home && ev.away) fixtures.push(ev);
      ev = null;
    } else if (ev) {
      const i = line.indexOf(':');
      if (i < 0) continue;
      const [name] = line.slice(0, i).split(';');
      const value = line.slice(i + 1);
      if (name === 'DTSTART') {
        const m = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
        if (!m) continue;
        if (m[7]) {
          const [d, t] = brussels.format(new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]))).split(' ');
          ev.date = d;
          ev.time = t;
        } else {
          ev.date = `${m[1]}-${m[2]}-${m[3]}`;
          ev.time = m[4] ? `${m[4]}:${m[5]}` : null;
        }
      } else if (name === 'SUMMARY') {
        let s = unescape(value);
        const score = s.match(/\(?\b(\d{1,2})\s*[-–]\s*(\d{1,2})\)?\s*$/);
        if (score) {
          ev.homeGoals = +score[1];
          ev.awayGoals = +score[2];
          s = s.slice(0, score.index).trim();
        }
        const teams = s.match(/^(.+?)\s+(?:-|–|vs\.?|v)\s+(.+)$/i);
        if (teams) {
          ev.home = teams[1].trim();
          ev.away = teams[2].trim();
        }
      } else if (name === 'LOCATION') ev.location = unescape(value) || null;
      else if (name === 'CATEGORIES') ev.competition = unescape(value) || null;
    }
  }
  return { fixtures, ranking: null };
}

function normalise(data) {
  if (!data || !Array.isArray(data.fixtures)) throw new Error('no "fixtures" list in the source');
  const num = (v) => (Number.isFinite(+v) && v !== null && v !== '' ? +v : null);
  const fixtures = data.fixtures
    .map((f) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date ?? '') || !f.home || !f.away) throw new Error(`bad fixture: ${JSON.stringify(f)}`);
      return {
        date: f.date,
        time: f.time || null,
        home: String(f.home),
        away: String(f.away),
        homeGoals: num(f.homeGoals),
        awayGoals: num(f.awayGoals),
        competition: f.competition || null,
        location: f.location || null,
      };
    })
    .sort((a, b) => (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? '')));
  const ranking = Array.isArray(data.ranking)
    ? data.ranking.map((r) => ({
        team: String(r.team),
        played: num(r.played) ?? 0,
        won: num(r.won) ?? 0,
        drawn: num(r.drawn) ?? 0,
        lost: num(r.lost) ?? 0,
        goalsFor: num(r.goalsFor) ?? 0,
        goalsAgainst: num(r.goalsAgainst) ?? 0,
        points: num(r.points) ?? 0,
      }))
    : null;
  return { fixtures, ranking };
}

async function load(team) {
  const url = process.env[team.env];
  let text;
  let from;
  if (url) {
    const res = await fetch(url, { headers: { accept: 'text/calendar, application/json' } });
    if (!res.ok) throw new Error(`${team.env} answered ${res.status}`);
    text = await res.text();
    from = team.env;
  } else {
    for (const ext of ['ics', 'json']) {
      const file = `import/${team.slug}.${ext}`;
      if (await exists(file)) {
        text = await readFile(file, 'utf8');
        from = file;
        break;
      }
    }
  }
  if (text === undefined) return null;
  const data = text.trimStart().startsWith('BEGIN:VCALENDAR') ? parseIcs(text) : JSON.parse(text);
  return { from, ...normalise(data) };
}

async function main() {
  const out = [];
  for (const team of TEAMS) {
    const fresh = await load(team);
    if (!fresh) {
      console.log(`${team.slug}: no source configured, left as is`);
      continue;
    }
    const file = `src/data/sync/${team.slug}.json`;
    const current = JSON.parse(await readFile(file, 'utf8'));
    const next = { fixtures: fresh.fixtures, ranking: fresh.ranking ?? current.ranking ?? [] };
    const same = JSON.stringify([current.fixtures, current.ranking]) === JSON.stringify([next.fixtures, next.ranking]);
    console.log(`${team.slug}: ${fresh.fixtures.length} matches from ${fresh.from}${same ? ', unchanged' : ', updated'}`);
    if (!same) out.push([file, { updated: new Date().toISOString(), ...next }]);
  }
  for (const [file, data] of out) await writeFile(file, JSON.stringify(data, null, 2) + '\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(`Calendar sync failed, data left untouched: ${err.message}`);
    process.exit(1);
  });
}
