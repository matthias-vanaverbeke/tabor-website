import type { Ctx } from '../../lib/ctx';
import type { SiteData, MatchView, TeamView, PostView, SpotlightView } from '../../lib/data';
import { copy } from './copy';

/** Plain data for the React views: strings and arrays only, so a view could be hydrated without losing anything. */
export interface NavLink {
  label: string;
  href: string;
  current: boolean;
}
export type MatchRow = {
  id: string;
  when: string;
  time: string;
  dateIso: string;
  kickoff: string;
  home: string;
  away: string;
  facts: string;
  played: boolean;
  score: string;
  result: string | null;
};
export interface TeamModel {
  key: string;
  name: string;
  href: string;
  rbfa: string;
  intro: string;
  photo: string | null;
  countLabel: string;
  /** Player count and league position, the parts that exist. */
  facts: string;
  groups: { title: string; players: { name: string; photo: string | null }[] }[];
  upcoming: MatchRow[];
  results: MatchRow[];
  last: MatchRow | null;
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
  club: SiteData['club'];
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
  facts: [m.atHome ? c.home : c.away, m.competition, !m.played && m.location].filter(Boolean).join(', '),
  played: m.played,
  score: m.played ? `${m.homeGoals}-${m.awayGoals}` : '',
  result: m.result,
});

const team = (tm: TeamView, ctx: Ctx, c: Record<string, string>): TeamModel => ({
  key: tm.key,
  name: tm.name,
  href: ctx.href(tm.key),
  rbfa: tm.rbfa,
  intro: tm.intro,
  photo: tm.photo,
  countLabel: tm.count > 0 ? ctx.t.players(tm.count) : c.noPlayers,
  facts: [tm.count > 0 && ctx.t.players(tm.count), tm.standing && `${ctx.t.ranking}: ${tm.standing}`].filter(Boolean).join(', '),
  groups: tm.groups.map((g) => ({ title: g.title, players: g.players.map((p) => ({ name: p.name, photo: p.photo })) })),
  upcoming: tm.upcoming.map((m) => row(m, c)),
  results: tm.results.map((m) => row(m, c)),
  last: tm.last ? row(tm.last, c) : null,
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
    nav: ctx.nav.map((n) => ({ label: n.label, href: n.href, current: n.current })),
    other: { label: ctx.other.label, href: ctx.other.href, lang: ctx.other.lang },
    chooser: ctx.chooser,
    year: ctx.year,
    t: ctx.t,
    c,
    hrefs: { news: ctx.href('news'), club: ctx.href('club'), sponsors: ctx.href('sponsors'), contact: ctx.href('contact') },
    club: data.club,
    teams: data.teams.map((tm) => team(tm, ctx, c)),
    news: data.news.map(post),
    sponsors: data.sponsors,
    contact: data.contact,
    spotlight: data.spotlight,
  };
}
