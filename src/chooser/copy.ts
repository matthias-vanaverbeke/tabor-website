import type { Lang } from '../i18n';

type Copy = Record<string, string> & { backup: Record<string, string> };

export const copy: Record<Lang, Copy> = {
  nl: {
    title: 'Kies een ontwerp',
    line: 'Zes richtingen voor dezelfde website. Elk ontwerp bevat alle pagina’s, in het Nederlands en het Engels. Kies er een en zeg wat je ervan vindt.',
    view: 'Bekijk',
    built: 'Gemaakt met',
    pages: 'Alle pagina’s: home, club, eerste ploeg, veteranen, nieuws, sponsors en contact.',
    skip: 'Naar de inhoud',
    screenshot: 'Startpagina van het ontwerp',
    foot: 'De inhoud komt uit Pages CMS en is in elk ontwerp dezelfde.',
    backup: {
      title: 'Reserve-ontwerpen',
      line: 'Deze ontwerpen vielen af bij de eerste selectie. Ze blijven bewaard en volledig werkend, maar staan niet meer op de keuzepagina.',
    },
  },
  en: {
    title: 'Pick a design',
    line: 'Six directions for the same website. Each design holds every page, in Dutch and in English. Pick one and say what you think.',
    view: 'View',
    built: 'Made with',
    pages: 'Every page: home, club, first team, veterans, news, sponsors and contact.',
    skip: 'Skip to content',
    screenshot: 'Home page of the design',
    foot: 'The content comes from Pages CMS and is the same in every design.',
    backup: {
      title: 'Backup designs',
      line: 'These designs did not make the first selection. They are kept and still work in full, but no longer appear on the chooser.',
    },
  },
};
