import type { CollectionEntry } from 'astro:content';
import site from '../data/site.json';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix an internal path (page or /media file) with the site's base path. */
export function url(path = '/'): string {
  if (/^([a-z]+:)?\/\//i.test(path) || /^(mailto|tel):/i.test(path)) return path;
  return base + (path.startsWith('/') ? path : '/' + path);
}

export function fmtDate(date: Date, withWeekday = false): string {
  return new Intl.DateTimeFormat('nl-BE', {
    weekday: withWeekday ? 'long' : undefined,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

type Fixture = CollectionEntry<'fixtures'>;

export const isPlayed = (f: Fixture) =>
  typeof f.data.goalsFor === 'number' && typeof f.data.goalsAgainst === 'number';

export function teams(f: Fixture): [string, string] {
  return f.data.home === false ? [f.data.opponent, site.name] : [site.name, f.data.opponent];
}

export function score(f: Fixture): string {
  const { goalsFor: gf, goalsAgainst: ga } = f.data;
  return f.data.home === false ? `${ga} – ${gf}` : `${gf} – ${ga}`;
}

export const byDateAsc = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  a.data.date.getTime() - b.data.date.getTime();
export const byDateDesc = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.getTime() - a.data.date.getTime();

export function dateParts(date: Date) {
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('nl-BE', { ...o, timeZone: 'UTC' }).format(date);
  return { day: f({ day: 'numeric' }), month: f({ month: 'short' }).replace('.', ''), weekday: f({ weekday: 'long' }), year: f({ year: 'numeric' }) };
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
