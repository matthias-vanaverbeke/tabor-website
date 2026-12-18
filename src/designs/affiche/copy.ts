import type { Lang } from '../../i18n';

/** Words this design adds to the shared ui strings. */
export const copy: Record<Lang, Record<string, string>> = {
  nl: {
    spotFacebook: 'Het evenement op Facebook',
    spotMail: 'Vragen? Mail de secretaris',
    skip: 'Naar de inhoud',
    menu: 'Menu',
    pitchCaption: 'Het terrein aan de Sint-Jansbergsesteenweg in Heverlee, gemaaid voor de match.',
    tableSoon: 'Het klassement volgt. Tot dan staat de officiële stand op RBFA.',
    home: 'thuis',
    away: 'uit',
    read: 'Lees het bericht',
    squadCount: 'spelers in de kern',
    noSquad: 'De spelerslijst volgt zodra de kern vastligt.',
    address: 'Adres',
    social: 'Sociale media',
    sponsorsLine: 'Dankzij hen staan we elke week op het veld.',
    printedFor: 'Gedrukt voor',
    season: 'seizoen',
    designs: 'Alle ontwerpen',
  },
  en: {
    spotFacebook: 'The event on Facebook',
    spotMail: 'Questions? Email the secretary',
    skip: 'Skip to content',
    menu: 'Menu',
    pitchCaption: 'The ground on Sint-Jansbergsesteenweg in Heverlee, mown for the match.',
    tableSoon: 'The league table will follow. Until then the official standings are on RBFA.',
    home: 'home',
    away: 'away',
    read: 'Read the post',
    squadCount: 'players in the squad',
    noSquad: 'The squad list will follow once the squad is set.',
    address: 'Address',
    social: 'Social media',
    sponsorsLine: 'Thanks to them we take the pitch every week.',
    printedFor: 'Printed for',
    season: 'season',
    designs: 'All designs',
  },
};

/** "2026–27" for a date in the season that starts in July. */
export function season(d = new Date()): string {
  const y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;
  return `${y}–${String(y + 1).slice(2)}`;
}
