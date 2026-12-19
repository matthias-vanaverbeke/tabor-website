import { getCollection, type CollectionEntry } from 'astro:content';
import site from '../data/site.json';
import teams from '../data/teams.json';
import club from '../data/club.json';
import { getMatches, getRanking, lastSynced, isPlayed, soonestFirst, latestFirst, type Match, type RankingRow } from './matches';
import { url, fmtDate, dateParts, byDateDesc, initials } from './util';
import { label, plural, pick, type Lang } from '../i18n';

/**
 * Everything a design needs, already formatted for one language, so a design only decides layout.
 * Nothing here is invented: an empty list stays empty and the design shows that honestly.
 */

export type TeamKey = 'first' | 'vets';
const teamName: Record<TeamKey, string> = { first: 'Eerste ploeg', vets: 'Veteranen' };
const teamInfo = { first: teams.eerstePloeg, vets: teams.veteranen };
const keyOf = (dutch: string): TeamKey => (dutch === 'Veteranen' ? 'vets' : 'first');

export interface MatchView {
  teamKey: TeamKey;
  /** Display name of the team, in the page's language. */
  team: string;
  date: Date;
  dateIso: string;
  /** Kick-off as an ISO local timestamp, for countdowns. */
  kickoff: string;
  day: string;
  month: string;
  weekday: string;
  year: string;
  /** "zaterdag 10 januari 2027" */
  long: string;
  /** "10 januari 2027" */
  short: string;
  home: string;
  away: string;
  time: string;
  played: boolean;
  homeGoals: number | null;
  awayGoals: number | null;
  goalsFor: number | null;
  goalsAgainst: number | null;
  result: 'won' | 'drawn' | 'lost' | null;
  competition: string;
  location: string;
  atHome: boolean;
  opponent: string;
}

export function matchView(m: Match, lang: Lang): MatchView {
  const d = dateParts(m.date, lang);
  const played = isPlayed(m);
  const atHome = m.home === site.name;
  const homeGoals = played ? (m.homeGoals as number) : null;
  const awayGoals = played ? (m.awayGoals as number) : null;
  const goalsFor = atHome ? homeGoals : awayGoals;
  const goalsAgainst = atHome ? awayGoals : homeGoals;
  const result = played ? ((goalsFor as number) > (goalsAgainst as number) ? 'won' : (goalsFor as number) < (goalsAgainst as number) ? 'lost' : 'drawn') : null;
  const dateIso = m.date.toISOString().slice(0, 10);
  return {
    teamKey: keyOf(m.team),
    team: label(lang, m.team),
    date: m.date,
    dateIso,
    kickoff: `${dateIso}T${m.time || '00:00'}:00`,
    day: d.day,
    month: d.month,
    weekday: d.weekday,
    year: d.year,
    long: fmtDate(m.date, true, lang),
    short: fmtDate(m.date, false, lang),
    home: m.home,
    away: m.away,
    time: m.time ?? '',
    played,
    homeGoals,
    awayGoals,
    goalsFor,
    goalsAgainst,
    result,
    competition: m.competition ?? '',
    location: m.location ?? '',
    atHome,
    opponent: atHome ? m.away : m.home,
  };
}

export interface PlayerView {
  name: string;
  photo: string | null;
  initials: string;
}
export interface GroupView {
  position: string;
  /** Plural, localised: "Spelers", "Players". */
  title: string;
  players: PlayerView[];
}
export interface TeamView {
  key: TeamKey;
  /** Localised display name. */
  name: string;
  rbfa: string;
  intro: string;
  photo: string | null;
  trainer: string;
  competition: string;
  /** Players, staff excluded. */
  count: number;
  groups: GroupView[];
  upcoming: MatchView[];
  results: MatchView[];
  next: MatchView | null;
  last: MatchView | null;
  ranking: RankingRow[];
  rankingUpdated: string | null;
  /** Position of the club in the ranking, 1-based, or null. */
  rank: number | null;
  /** The position in words: "4e van 12", "4th of 12", or null. */
  standing: string | null;
}

export interface SponsorView {
  name: string;
  href: string | null;
  logo: string | null;
}

export interface PostView {
  id: string;
  title: string;
  summary: string;
  date: string;
  dateIso: string;
  image: string | null;
  /** English body paragraphs when the page is English and the post has them. */
  english: string[] | null;
}

export interface SpotlightView {
  id: string;
  title: string;
  summary: string;
  /** "zaterdag 9 en zondag 10 januari 2027" */
  when: string;
  /** "9 en 10 jan", for a figure. */
  short: string;
  startIso: string;
  endIso: string;
  time: string;
  location: string;
  facebook: string;
  image: string | null;
  /** The event's days, for designs that set each day as a figure. */
  days: { day: string; month: string; weekday: string; iso: string }[];
}

/** The club introduction, from src/data/club.json. */
export interface ClubView {
  /** The introduction, one entry per paragraph. */
  paragraphs: string[];
  /** The club photo, or the home page photo when none is set. */
  photo: string | null;
  /** Short facts as entered in the CMS: "Opgericht" / "1975". */
  facts: { label: string; value: string }[];
}

export interface ContactView {
  email: string;
  phone: string;
  /** Multi-line address as entered. */
  address: string;
  addressLines: string[];
  addressFlat: string;
  mapEmbed: string;
  mapLink: string;
  facebook: string;
  instagram: string;
}

export interface SiteData {
  lang: Lang;
  name: string;
  tagline: string;
  description: string;
  logo: string;
  photo: string | null;
  news: PostView[];
  upcoming: MatchView[];
  results: MatchView[];
  /** The soonest match of any team. */
  next: MatchView | null;
  /** The next match of each team that has one. */
  nextPerTeam: MatchView[];
  latest: MatchView | null;
  teams: TeamView[];
  sponsors: SponsorView[];
  club: ClubView;
  contact: ContactView;
  /** The event in the spotlight, when one is current at build time. */
  spotlight: SpotlightView | null;
  facebookEmbed: string;
  instagramEmbed: string;
}

export function postView(p: CollectionEntry<'news'>, lang: Lang): PostView {
  const english = lang === 'en' && p.data.bodyEn ? p.data.bodyEn.split(/\n\s*\n/).filter(Boolean) : null;
  return {
    id: p.id,
    title: pick(lang, p.data.title, p.data.titleEn),
    summary: pick(lang, p.data.summary, p.data.summaryEn),
    date: fmtDate(p.data.date, false, lang),
    dateIso: p.data.date.toISOString().slice(0, 10),
    image: p.data.image ? url(p.data.image) : null,
    english,
  };
}

const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;
const standing = (rank: number, of: number, lang: Lang) => (lang === 'nl' ? `${rank}e van ${of}` : `${ordinal(rank)} of ${of}`);

/** Pages CMS leaves out fields that are empty, so every field of the club file is optional. */
const clubFile = club as { intro?: string; introEn?: string; photo?: string; facts?: { label?: string; labelEn?: string; value?: string }[] };

const DAY = 86400000;

/** The current spotlight event: shown from `showFrom` (30 days before by default) until the end of `showUntil` (its last day by default), the soonest first. */
export async function getSpotlight(lang: Lang, now = new Date()): Promise<SpotlightView | null> {
  const entries = (await getCollection('spotlight'))
    .map((e) => {
      const start = e.data.start;
      const end = e.data.end && e.data.end >= start ? e.data.end : start;
      const from = e.data.showFrom ?? new Date(start.getTime() - 30 * DAY);
      const until = e.data.showUntil ?? end;
      return { e, start, end, from, until };
    })
    .filter(({ from, until }) => from.getTime() <= now.getTime() && now.getTime() < until.getTime() + DAY)
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const hit = entries[0];
  if (!hit) return null;
  const { e, start, end } = hit;
  const a = dateParts(start, lang);
  const b = dateParts(end, lang);
  const sameDay = start.getTime() === end.getTime();
  const sameMonth = a.month === b.month && a.year === b.year;
  const and = lang === 'nl' ? 'en' : 'and';
  const to = lang === 'nl' ? 'tot' : 'to';
  const when = sameDay
    ? fmtDate(start, true, lang)
    : sameMonth
      ? `${a.weekday} ${a.day} ${and} ${b.weekday} ${b.day} ${fmtDate(end, false, lang).replace(/^\d+\s/, '')}`
      : `${fmtDate(start, true, lang)} ${to} ${fmtDate(end, true, lang)}`;
  const short = sameDay ? `${a.day} ${a.month}` : sameMonth ? `${a.day} ${and} ${b.day} ${a.month}` : `${a.day} ${a.month} ${to} ${b.day} ${b.month}`;
  const days = [];
  for (let t = start.getTime(); t <= end.getTime() && days.length < 7; t += DAY) {
    const d = new Date(t);
    const parts = dateParts(d, lang);
    days.push({ day: parts.day, month: parts.month, weekday: parts.weekday, iso: d.toISOString().slice(0, 10) });
  }
  return {
    id: e.id,
    title: pick(lang, e.data.title, e.data.titleEn),
    summary: pick(lang, e.data.summary, e.data.summaryEn),
    when,
    short,
    startIso: start.toISOString().slice(0, 10),
    endIso: end.toISOString().slice(0, 10),
    time: e.data.time ?? '',
    location: e.data.location ?? '',
    facebook: e.data.facebook ?? '',
    image: e.data.image ? url(e.data.image) : null,
    days,
  };
}

const cache = new Map<Lang, Promise<SiteData>>();

export function getData(lang: Lang): Promise<SiteData> {
  if (!cache.has(lang)) cache.set(lang, build(lang));
  return cache.get(lang)!;
}

async function build(lang: Lang): Promise<SiteData> {
  const news = (await getCollection('news')).sort(byDateDesc).map((p) => postView(p, lang));
  const all = (await getMatches()).map((m) => matchView(m, lang));
  const upcoming = all.filter((m) => !m.played).sort((a, b) => a.date.getTime() - b.date.getTime() || a.time.localeCompare(b.time));
  const results = all.filter((m) => m.played).sort((a, b) => b.date.getTime() - a.date.getTime() || b.time.localeCompare(a.time));
  const players = await getCollection('players');
  const order = ['Speler', 'Staf'];

  const teamViews: TeamView[] = (['first', 'vets'] as TeamKey[]).map((key) => {
    const dutch = teamName[key];
    const info = teamInfo[key];
    const rolesOf = (p: (typeof players)[number]) => (key === 'first' ? p.data.eerstePloeg : p.data.veteranen);
    const mine = players.filter((p) => rolesOf(p).length > 0);
    const positions = [...order, ...new Set(mine.flatMap(rolesOf).filter((p) => !order.includes(p)))];
    const groups = positions
      .map((position) => ({
        position,
        title: plural(lang, position),
        players: mine
          .filter((p) => rolesOf(p).includes(position))
          .sort((a, b) => a.data.name.localeCompare(b.data.name))
          .map((p) => ({ name: p.data.name, photo: p.data.photo ? url(p.data.photo) : null, initials: initials(p.data.name) })),
      }))
      .filter((g) => g.players.length > 0);
    const ranking = getRanking(dutch);
    const synced = lastSynced(dutch);
    const rankIndex = ranking.findIndex((r) => /tabor/i.test(r.team));
    return {
      key,
      name: label(lang, dutch),
      rbfa: info.rbfa,
      intro: pick(lang, info.intro, info.introEn),
      photo: info.photo ? url(info.photo) : null,
      trainer: info.trainer,
      competition: info.competition,
      count: mine.filter((p) => rolesOf(p).some((r) => r !== 'Staf')).length,
      groups,
      upcoming: upcoming.filter((m) => m.teamKey === key),
      results: results.filter((m) => m.teamKey === key),
      next: upcoming.find((m) => m.teamKey === key) ?? null,
      last: results.find((m) => m.teamKey === key) ?? null,
      ranking,
      rankingUpdated: synced ? fmtDate(synced, false, lang) : null,
      rank: rankIndex >= 0 ? rankIndex + 1 : null,
      standing: rankIndex >= 0 ? standing(rankIndex + 1, ranking.length, lang) : null,
    };
  });

  const sponsors = (await getCollection('sponsors'))
    .sort((a, b) => a.data.name.localeCompare(b.data.name))
    .map((s) => ({ name: s.data.name, href: s.data.url || null, logo: s.data.logo ? url(s.data.logo) : null }));

  const addressFlat = site.address.replace(/\s+/g, ' ').trim();
  // The pin can sit on the pitch itself; the address alone lands Google on the street side.
  const pin = ((site as { mapPin?: string }).mapPin ?? '').replace(/\s+/g, '');
  const mapQuery = pin || addressFlat;
  const contact: ContactView = {
    email: site.email,
    phone: site.phone,
    address: site.address,
    addressLines: site.address.split('\n').map((l) => l.trim()).filter(Boolean),
    addressFlat,
    mapEmbed: mapQuery ? `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=17&output=embed` : '',
    mapLink: mapQuery ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}` : '',
    facebook: site.facebook,
    instagram: site.instagram,
  };

  return {
    lang,
    name: site.name,
    tagline: pick(lang, site.tagline, site.taglineEn),
    description: pick(lang, site.description, site.descriptionEn),
    logo: url(site.logo),
    photo: site.heroImage ? url(site.heroImage) : null,
    news,
    upcoming,
    results,
    next: upcoming[0] ?? null,
    nextPerTeam: teamViews.map((t) => t.next).filter((m): m is MatchView => m !== null),
    latest: results[0] ?? null,
    teams: teamViews,
    sponsors,
    club: {
      paragraphs: pick(lang, clubFile.intro, clubFile.introEn).split(/\n+/).map((p) => p.trim()).filter(Boolean),
      photo: clubFile.photo ? url(clubFile.photo) : site.heroImage ? url(site.heroImage) : null,
      facts: (clubFile.facts ?? [])
        .map((f) => ({ label: pick(lang, f.label, f.labelEn), value: f.value ?? '' }))
        .filter((f) => f.label && f.value),
    },
    contact,
    spotlight: await getSpotlight(lang),
    facebookEmbed: site.facebook
      ? `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(site.facebook)}&tabs=timeline&width=500&height=560&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`
      : '',
    instagramEmbed: site.instagram ? site.instagram.replace(/\/?(\?.*)?$/, '') + '/embed/' : '',
  };
}
