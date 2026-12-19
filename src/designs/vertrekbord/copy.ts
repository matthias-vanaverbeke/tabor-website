import type { Lang } from '../../i18n';

/** Words this design adds to the shared ui strings. */
export const copy: Record<Lang, Record<string, string>> = {
  nl: {
    skip: 'Naar de inhoud',
    menu: 'Menu',
    all: 'Alle',
    pick: 'Toon de wedstrijden van',
    date: 'Datum',
    kickoff: 'Aftrap',
    team: 'Ploeg',
    opponent: 'Tegenstander',
    where: 'Waar',
    until: 'Nog',
    score: 'Uitslag',
    home: 'Thuis',
    away: 'Uit',
    day: 'dag',
    days: 'dagen',
    today: 'vandaag',
    standing: 'Klassement',
    nextHome: 'Volgende thuismatch',
    noHome: 'Er staat nog geen thuismatch gepland.',
    homeLine: 'Kies een ploeg en kom kijken.',
    playersLabel: 'Spelers',
    noSquad: 'De spelerslijst volgt zodra de kern vastligt.',
    tableSoon: 'Het klassement volgt. Tot dan staat de officiële stand op RBFA.',
    address: 'Adres',
    social: 'Sociale media',
    read: 'Lees het bericht',
    spotFacebook: 'Het evenement op Facebook',
    spotMail: 'Vragen? Mail de secretaris',
    statement: 'Eindhalte: de kantine',
    designs: 'Alle ontwerpen',
  },
  en: {
    skip: 'Skip to content',
    menu: 'Menu',
    all: 'All',
    pick: 'Show the matches of',
    date: 'Date',
    kickoff: 'Kick-off',
    team: 'Team',
    opponent: 'Opponent',
    where: 'Where',
    until: 'In',
    score: 'Score',
    home: 'Home',
    away: 'Away',
    day: 'day',
    days: 'days',
    today: 'today',
    standing: 'League table',
    nextHome: 'Next home match',
    noHome: 'No home match has been scheduled yet.',
    homeLine: 'Pick a team and come and watch.',
    playersLabel: 'Players',
    noSquad: 'The squad list will follow once the squad is set.',
    tableSoon: 'The league table will follow. Until then the official standings are on RBFA.',
    address: 'Address',
    social: 'Social media',
    read: 'Read the post',
    spotFacebook: 'The event on Facebook',
    spotMail: 'Questions? Email the secretary',
    statement: 'Last stop: the clubhouse',
    designs: 'All designs',
  },
};

/** Whole days from today, in Belgium, to an ISO date. */
export const daysTo = (iso: string) => {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels' }).format(new Date());
  return Math.round((Date.parse(iso) - Date.parse(today)) / 86400000);
};
export const daysText = (lang: Lang, iso: string) => {
  const n = daysTo(iso);
  const c = copy[lang];
  return n < 0 ? '–' : n === 0 ? c.today : `${n} ${n === 1 ? c.day : c.days}`;
};
/** "za 9 jan", "Sat 9 Jan" */
export const shortDay = (lang: Lang, m: { weekday: string; day: string; month: string }) => `${m.weekday.slice(0, lang === 'nl' ? 2 : 3)} ${m.day} ${m.month}`;
