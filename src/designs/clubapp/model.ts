import type { Ctx } from '../../lib/ctx';
import type { SiteData, MatchView, TeamView, PostView, SpotlightView } from '../../lib/data';
import { copy } from './copy';

/** Plain data for the React views: strings and arrays only, so a view could be hydrated without losing anything. */
export interface NavLink {
  label: string;
  href: string;
  current: boolean;
}
export interface MatchRow {
  id: string;
  when: string;
  time: string;
  dateIso: string;
  kickoff: string;
  home: string;
  away: string;
  team: string;
  facts: string;
  played: boolean;
  score: string;
  result: string | null;
  opponent: string;
  atHome: boolean;
}
export interface TeamModel {
  key: string;
  name: string;
  href: string;
  rbfa: string;
  intro: string;
  photo: string | null;
  count: number;
  countLabel: string;
  groups: { title: string; players: { name: string; photo: string | null }[] }[];
  upcoming: MatchRow[];
  results: MatchRow[];
  next: MatchRow | null;
  ranking: { pos: number; team: string; played: number; won: number; drawn: number; lost: number; diff: string; points: number; us: boolean }[];
  rankingUpdated: string | null;
}
export interface PostModel {
  id: string;
  title: string;
  summary: string;
  date: string;
  dateIso: string;
  image: string | null;
  href: string;
  english: string[] | null;
}
export interface Model {
  lang: string;
  name: string;
  tagline: string;
  description: string;
  logo: string;
  photo: string | null;
  heroAlt: string;
  home: string;
  nav: NavLink[];
  other: { label: string; href: string; lang: string };
  chooser: string;
  year: number;
  t: Record<string, any>;
  c: Record<string, string>;
  hrefs: Record<string, string>;
  next: MatchRow | null;
  upcoming: MatchRow[];
  results: MatchRow[];
  teams: TeamModel[];
  news: PostModel[];
  sponsors: { name: string; href: string | null; logo: string | null }[];
  contact: SiteData['contact'];
  spotlight: SpotlightView | null;
}

const row = (m: MatchView, c: Record<string, string>): MatchRow => ({
  id: `${m.teamKey}-${m.dateIso}`,
  when: `${m.weekday} ${m.day} ${m.month}`,
  time: m.time,
  dateIso: m.dateIso,
  kickoff: m.kickoff,
  home: m.home,
  away: m.away,
  team: m.team,
  facts: [m.atHome ? c.home : c.away, m.competition, !m.played && m.location].filter(Boolean).join(', '),
  played: m.played,
  score: m.played ? `${m.homeGoals}-${m.awayGoals}` : '',
  result: m.result,
  opponent: m.opponent,
  atHome: m.atHome,
});

const team = (tm: TeamView, ctx: Ctx, c: Record<string, string>): TeamModel => ({
  key: tm.key,
  name: tm.name,
  href: ctx.href(tm.key),
  rbfa: tm.rbfa,
  intro: tm.intro,
  photo: tm.photo,
  count: tm.count,
  countLabel: tm.count > 0 ? `${tm.count} ${c.players}` : c.noPlayers,
  groups: tm.groups.map((g) => ({ title: g.title, players: g.players.map((p) => ({ name: p.name, photo: p.photo })) })),
  upcoming: tm.upcoming.map((m) => row(m, c)),
  results: tm.results.map((m) => row(m, c)),
  next: tm.next ? row(tm.next, c) : null,
  ranking: tm.ranking.map((r, i) => ({ pos: i + 1, team: r.team, played: r.played, won: r.won, drawn: r.drawn, lost: r.lost, diff: (r.goalsFor - r.goalsAgainst > 0 ? '+' : '') + (r.goalsFor - r.goalsAgainst), points: r.points, us: /tabor/i.test(r.team) })),
  rankingUpdated: tm.rankingUpdated,
});

export function toModel(ctx: Ctx, data: SiteData): Model {
  const c = copy[ctx.lang];
  const post = (p: PostView): PostModel => ({ ...p, href: ctx.postHref(p.id) });
  return {
    lang: ctx.lang,
    name: data.name,
    tagline: data.tagline,
    description: data.description,
    logo: data.logo,
    photo: data.photo,
    heroAlt: ctx.t.heroAlt,
    home: ctx.home,
    nav: ctx.menu.map((n) => ({ label: n.label, href: n.href, current: n.current })),
    other: { label: ctx.other.label, href: ctx.other.href, lang: ctx.other.lang },
    chooser: ctx.chooser,
    year: ctx.year,
    t: ctx.t,
    c,
    hrefs: { news: ctx.href('news'), fixtures: ctx.href('fixtures'), sponsors: ctx.href('sponsors'), contact: ctx.href('contact'), first: ctx.href('first'), vets: ctx.href('vets') },
    next: data.next ? row(data.next, c) : null,
    upcoming: data.upcoming.map((m) => row(m, c)),
    results: data.results.map((m) => row(m, c)),
    teams: data.teams.map((tm) => team(tm, ctx, c)),
    news: data.news.map(post),
    sponsors: data.sponsors,
    contact: data.contact,
    spotlight: data.spotlight,
  };
}
