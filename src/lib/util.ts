
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix an internal path (page or /media file) with the site's base path. */
export function url(path = '/'): string {
  if (/^([a-z]+:)?\/\//i.test(path) || /^(mailto|tel):/i.test(path)) return path;
  return base + (path.startsWith('/') ? path : '/' + path);
}

export function fmtDate(date: Date, withWeekday = false, lang: 'nl' | 'en' = 'nl'): string {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'nl-BE', {
    weekday: withWeekday ? 'long' : undefined,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export const byDateAsc = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  a.data.date.getTime() - b.data.date.getTime();
export const byDateDesc = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.getTime() - a.data.date.getTime();

export function dateParts(date: Date, lang: 'nl' | 'en' = 'nl') {
  const f = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'nl-BE', { ...o, timeZone: 'UTC' }).format(date);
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
