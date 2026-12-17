import { getCollection } from 'astro:content';
import site from '../data/site.json';
import eerstePloeg from '../data/sync/eerste-ploeg.json';
import veteranen from '../data/sync/veteranen.json';
import klassement from '../data/klassement.json';

export interface Match {
  team: string;
  date: Date;
  time?: string | null;
  home: string;
  away: string;
  homeGoals?: number | null;
  awayGoals?: number | null;
  competition?: string | null;
  location?: string | null;
}
export interface RankingRow {
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
}
interface SyncFile {
  updated: string | null;
  fixtures: (Omit<Match, 'team' | 'date'> & { date: string })[];
  ranking: RankingRow[];
}
const synced: Record<string, SyncFile> = {
  'Eerste ploeg': eerstePloeg as SyncFile,
  Veteranen: veteranen as SyncFile,
};
const manualRanking: Record<string, RankingRow[]> = {
  'Eerste ploeg': (klassement.eerstePloeg ?? []) as RankingRow[],
  Veteranen: (klassement.veteranen ?? []) as RankingRow[],
};
const day = (d: Date) => d.toISOString().slice(0, 10);

/** Synced matches plus the ones entered in Pages CMS. A CMS match replaces a synced one on the same day. */
export async function getMatches(): Promise<Match[]> {
  const manual: Match[] = (await getCollection('fixtures')).map(({ data: f }) => {
    const away = f.home === false;
    return {
      team: f.team,
      date: f.date,
      time: f.time,
      home: away ? f.opponent : site.name,
      away: away ? site.name : f.opponent,
      homeGoals: away ? f.goalsAgainst : f.goalsFor,
      awayGoals: away ? f.goalsFor : f.goalsAgainst,
      competition: f.competition,
      location: f.location,
    };
  });
  const taken = new Set(manual.map((m) => `${m.team}|${day(m.date)}`));
  const fromSync: Match[] = Object.entries(synced).flatMap(([team, file]) =>
    file.fixtures
      .map((f) => ({ ...f, team, date: new Date(`${f.date}T00:00:00Z`) }))
      .filter((m) => !taken.has(`${team}|${day(m.date)}`)),
  );
  return [...manual, ...fromSync];
}

export const isPlayed = (m: Match) => typeof m.homeGoals === 'number' && typeof m.awayGoals === 'number';
export const score = (m: Match) => `${m.homeGoals} – ${m.awayGoals}`;
const stamp = (m: Match) => m.date.getTime() + (m.time ? parseInt(m.time.replace(':', ''), 10) : 0);
export const soonestFirst = (a: Match, b: Match) => stamp(a) - stamp(b);
export const latestFirst = (a: Match, b: Match) => stamp(b) - stamp(a);

/** Ranking from the sync when it has one, otherwise the one entered in Pages CMS (sorted by points). */
export function getRanking(team: string): RankingRow[] {
  const fromSync = synced[team]?.ranking ?? [];
  if (fromSync.length > 0) return fromSync;
  return [...(manualRanking[team] ?? [])].sort(
    (a, b) =>
      b.points - a.points ||
      b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst) ||
      b.goalsFor - a.goalsFor ||
      a.team.localeCompare(b.team),
  );
}

export function lastSynced(team: string): Date | null {
  const u = synced[team]?.updated;
  return u ? new Date(u) : null;
}
