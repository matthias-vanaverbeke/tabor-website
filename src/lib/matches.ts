import eerstePloeg from '../data/sync/eerste-ploeg.json';
import veteranen from '../data/sync/veteranen.json';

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
/** The matches of both teams, as synced from RBFA by scripts/sync-calendar.mjs. */
export async function getMatches(): Promise<Match[]> {
  return Object.entries(synced).flatMap(([team, file]) =>
    file.fixtures.map((f) => ({ ...f, team, date: new Date(`${f.date}T00:00:00Z`) })),
  );
}

export const isPlayed = (m: Match) => typeof m.homeGoals === 'number' && typeof m.awayGoals === 'number';
export const score = (m: Match) => `${m.homeGoals} – ${m.awayGoals}`;
const stamp = (m: Match) => m.date.getTime() + (m.time ? parseInt(m.time.replace(':', ''), 10) : 0);
export const soonestFirst = (a: Match, b: Match) => stamp(a) - stamp(b);
export const latestFirst = (a: Match, b: Match) => stamp(b) - stamp(a);

export function getRanking(team: string): RankingRow[] {
  return synced[team]?.ranking ?? [];
}

export function lastSynced(team: string): Date | null {
  const u = synced[team]?.updated;
  return u ? new Date(u) : null;
}
