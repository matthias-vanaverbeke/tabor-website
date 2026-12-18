import type { Lang } from '../../i18n';

/** Words this design adds to the shared ui strings. */
export const copy: Record<Lang, Record<string, string>> = {
  nl: {
    spotFacebook: 'Het evenement op Facebook',
    spotMail: 'Vragen? Mail de secretaris',
    skip: 'Naar de inhoud',
    menu: 'Menu',
    home: 'thuis',
    away: 'uit',
    designs: 'Alle ontwerpen',
    read: 'Lees het bericht',
    squadCount: 'spelers in de kern',
    noSquad: 'De spelerslijst volgt zodra de kern vastligt.',
    address: 'Adres',
    social: 'Sociale media',
    sponsorsLine: 'Dankzij hen staan we elke week op het veld.',
    tableSoon: 'Het klassement volgt. Tot dan staat de officiële stand op RBFA.',
    signoff: 'Tot op het veld.',
    season: 'seizoen',
    kickoff: 'Aftrap',
    opponent: 'Tegenstander',
    firstVisit: 'Zo begin je',
    step1: 'Kom kijken',
    step1Line: 'Kies een ploeg en kijk wanneer ze thuis speelt:',
    step2: 'Speel mee',
    step2Line: 'Mail de secretaris en kom eens langs.',
    step3: 'Het terrein',
    inTable: 'in het klassement',
    date: 'Datum',
    match: 'Wedstrijd',
    score: 'Uitslag',
  },
  en: {
    spotFacebook: 'The event on Facebook',
    spotMail: 'Questions? Email the secretary',
    skip: 'Skip to content',
    menu: 'Menu',
    home: 'home',
    away: 'away',
    designs: 'All designs',
    read: 'Read the post',
    squadCount: 'players in the squad',
    noSquad: 'The squad list will follow once the squad is set.',
    address: 'Address',
    social: 'Social media',
    sponsorsLine: 'Thanks to them we take the pitch every week.',
    tableSoon: 'The league table will follow. Until then the official standings are on RBFA.',
    signoff: 'See you on the pitch.',
    season: 'season',
    kickoff: 'Kick-off',
    opponent: 'Opponent',
    firstVisit: 'How to start',
    step1: 'Come and watch',
    step1Line: 'Pick a team and see when it plays at home:',
    step2: 'Play along',
    step2Line: 'Email the secretary and come round.',
    step3: 'The ground',
    inTable: 'in the table',
    date: 'Date',
    match: 'Match',
    score: 'Score',
  },
};

/** "1e", "2nd" */
export const ordinal = (lang: Lang, n: number) => {
  if (lang === 'nl') return `${n}e`;
  const r = n % 100;
  const s = r > 10 && r < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${s}`;
};
