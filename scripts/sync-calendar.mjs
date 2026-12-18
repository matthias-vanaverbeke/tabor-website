// Updates src/data/sync/<team>.json (calendar, results and ranking).
// Source per team, first match wins:
//   1. a URL in CALENDAR_URL_<TEAM> (an iCal subscription link or a JSON feed)
//   2. a file in import/<team>.ics or import/<team>.json
//   3. the RBFA downloads (https://www.rbfa.be/nl/competities/downloads), refreshed there every night.
//      RBFA offers them to affiliated clubs and members only, for non-commercial use.
// On any error the script exits without touching the data files, so the site keeps showing the last good data.
import { readFile, writeFile, access } from 'node:fs/promises';
import { inflateRawSync } from 'node:zlib';

// The club's registration number in the RBFA files. Both teams carry it, so the series tells them apart:
// a team gets every series (DIV) the club plays in whose code matches its pattern.
const RBFA = {
  club: '42048',
  results: 'https://static.rbfa.be/project/publiek/download/vvlresdownP.zip',
  rankings: 'https://static.rbfa.be/project/publiek/download/vvlcltdownP.zip',
  // Matches without a score that carry one of these are off: postponed, stopped, team withdrawn.
  off: new Set(['PP', 'ST', 'AMC']),
};
const TEAMS = [
  { slug: 'eerste-ploeg', env: 'CALENDAR_URL_EERSTE_PLOEG', div: /^RE(?!V)/ },
  { slug: 'veteranen', env: 'CALENDAR_URL_VETERANEN', div: /^REV/ },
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

/** The one file inside a zip archive, as text. */
export function unzipSingle(buf) {
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end < 0) throw new Error('not a zip archive');
  const dir = buf.readUInt32LE(end + 16);
  if (buf.readUInt32LE(dir) !== 0x02014b50) throw new Error('zip directory not found');
  const method = buf.readUInt16LE(dir + 10);
  const size = buf.readUInt32LE(dir + 20);
  const local = buf.readUInt32LE(dir + 42);
  const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
  const packed = buf.subarray(start, start + size);
  const raw = method === 0 ? packed : method === 8 ? inflateRawSync(packed) : null;
  if (!raw) throw new Error(`zip compression method ${method} not supported`);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(raw);
  } catch {
    return new TextDecoder('latin1').decode(raw);
  }
}

function csvRows(text, columns) {
  const [head, ...lines] = text.replace(/\r\n?/g, '\n').split('\n').filter(Boolean);
  const names = head.split(';').map((n) => n.trim());
  for (const c of columns) if (!names.includes(c)) throw new Error(`column ${c} missing, RBFA changed the file layout`);
  return lines.map((line) => {
    const cells = line.split(';');
    return Object.fromEntries(names.map((n, i) => [n, (cells[i] ?? '').trim()]));
  });
}

/** Fixtures and ranking per team slug out of the two RBFA csv files. `ownName` replaces the club's name in them. */
export function parseRbfa(resultsCsv, rankingsCsv, ownName) {
  const mine = csvRows(resultsCsv, ['DIV', 'DATE', 'HOUR', 'HOME', 'AWAY', 'RH', 'RA', 'STATUS', 'REGNUMBERHOME', 'REGNUMBERAWAY']).filter(
    (r) => r.REGNUMBERHOME === RBFA.club || r.REGNUMBERAWAY === RBFA.club,
  );
  const aliases = new Set(mine.map((r) => (r.REGNUMBERHOME === RBFA.club ? r.HOME : r.AWAY)));
  const name = (n) => (aliases.has(n) ? ownName : n);
  const table = csvRows(rankingsCsv, ['DIV', 'TEAM', 'M', 'W', 'L', 'D', 'G+', 'G-', 'PTS']);
  const out = {};
  for (const team of TEAMS) {
    const rows = mine.filter((r) => team.div.test(r.DIV));
    const fixtures = rows
      .filter((r) => r.RH !== '' || !RBFA.off.has(r.STATUS))
      .map((r) => {
        const d = r.DATE.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (!d) throw new Error(`bad date in RBFA results: ${r.DATE}`);
        return {
          date: `${d[3]}-${d[2]}-${d[1]}`,
          time: /^\d{2}:\d{2}$/.test(r.HOUR) ? r.HOUR : null,
          home: name(r.HOME),
          away: name(r.AWAY),
          homeGoals: r.RH,
          awayGoals: r.RA,
        };
      });
    // The ranking of the series with the most matches: the league, not a cup that happens to share the pattern.
    const count = {};
    for (const r of rows) count[r.DIV] = (count[r.DIV] ?? 0) + 1;
    const league = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
    const ranking = table
      .filter((r) => r.DIV === league)
      .map((r) => ({ team: name(r.TEAM), played: r.M, won: r.W, drawn: r.D, lost: r.L, goalsFor: r['G+'], goalsAgainst: r['G-'], points: r.PTS }));
    out[team.slug] = { fixtures, ranking: ranking.length ? ranking : null };
  }
  return out;
}

let rbfaData;
async function fromRbfa(team) {
  rbfaData ??= (async () => {
    const get = async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${url} answered ${res.status}`);
      return unzipSingle(Buffer.from(await res.arrayBuffer()));
    };
    const [results, rankings] = await Promise.all([get(RBFA.results), get(RBFA.rankings)]);
    const site = JSON.parse(await readFile('src/data/site.json', 'utf8'));
    return parseRbfa(results, rankings, site.name);
  })();
  return (await rbfaData)[team.slug];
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
  if (text === undefined) {
    // Between seasons the RBFA files hold no matches for the club: keep what we have.
    const data = await fromRbfa(team);
    return data.fixtures.length ? { from: 'RBFA', ...normalise(data) } : null;
  }
  const data = text.trimStart().startsWith('BEGIN:VCALENDAR') ? parseIcs(text) : JSON.parse(text);
  return { from, ...normalise(data) };
}

async function main() {
  const out = [];
  for (const team of TEAMS) {
    const fresh = await load(team);
    if (!fresh) {
      console.log(`${team.slug}: no matches at the source, left as is`);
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
