import { getCollection } from 'astro:content';
import site from '../data/site.json';
import teams from '../data/teams.json';
import { getMatches, getRanking, isPlayed, soonestFirst, latestFirst, score, type Match } from './matches';
import { url, fmtDate, dateParts, byDateDesc } from './util';

/** Everything a homepage design needs, already formatted, so each design only handles layout. */
export async function getHome() {
  const news = (await getCollection('news'))
    .sort(byDateDesc)
    .slice(0, 3)
    .map((p) => ({
      title: p.data.title,
      date: fmtDate(p.data.date),
      summary: p.data.summary ?? '',
      image: p.data.image ? url(p.data.image) : null,
      href: url(`/nieuws/${p.id}/`),
    }));
  const fmt = (m: Match) => {
    const d = dateParts(m.date);
    return {
      team: m.team,
      day: d.day,
      month: d.month,
      weekday: d.weekday,
      home: m.home,
      away: m.away,
      time: m.time ?? '',
      score: isPlayed(m) ? score(m) : '',
      competition: m.competition ?? '',
      iso: `${m.date.toISOString().slice(0, 10)}T${m.time || '00:00'}:00`,
      atHome: m.home === site.name,
    };
  };
  const all = await getMatches();
  const allUpcoming = all.filter((m) => !isPlayed(m)).sort(soonestFirst).map(fmt);
  const allResults = all.filter(isPlayed).sort(latestFirst).map(fmt);
  const upcoming = allUpcoming.slice(0, 5);
  const results = allResults.slice(0, 5);
  const nextOf = (team: string) => allUpcoming.find((m) => m.team === team) ?? null;
  const lastOf = (team: string) => allResults.find((m) => m.team === team) ?? null;
  const players = await getCollection('players');
  const count = (team: string) => players.filter((p) => p.data.team === team && p.data.position !== 'Staf').length;
  const label = (n: number) => (n === 1 ? '1 speler' : `${n} spelers`);
  const squads = [
    { name: 'Eerste ploeg', href: url('/eerste-ploeg/'), rbfa: teams.eerstePloeg.rbfa, count: count('Eerste ploeg'), label: label(count('Eerste ploeg')), next: nextOf('Eerste ploeg'), last: lastOf('Eerste ploeg'), upcoming: allUpcoming.filter((m) => m.team === 'Eerste ploeg').slice(0, 5), ranking: getRanking('Eerste ploeg') },
    { name: 'Veteranen', href: url('/veteranen/'), rbfa: teams.veteranen.rbfa, count: count('Veteranen'), label: label(count('Veteranen')), next: nextOf('Veteranen'), last: lastOf('Veteranen'), upcoming: allUpcoming.filter((m) => m.team === 'Veteranen').slice(0, 5), ranking: getRanking('Veteranen') },
  ];
  const sponsors = (await getCollection('sponsors'))
    .sort((a, b) => a.data.name.localeCompare(b.data.name))
    .map((s) => ({ name: s.data.name, href: s.data.url ?? '', logo: s.data.logo ? url(s.data.logo) : null }));
  const flat = site.address.replace(/\s+/g, ' ').trim();
  return {
    site,
    logo: url(site.logo),
    photo: url(site.heroImage),
    news,
    upcoming,
    results,
    next: upcoming[0] ?? null,
    squads,
    sponsors,
    map: `https://www.google.com/maps?q=${encodeURIComponent(flat)}&output=embed`,
    overview: url('/ontwerpen/'),
  };
}
