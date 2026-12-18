import type { Lang } from '../i18n';

export const copy: Record<Lang, Record<string, string>> = {
  nl: {
    title: 'Kies een ontwerp',
    line: 'Zeven richtingen voor dezelfde website. Elk ontwerp bevat alle pagina’s, in het Nederlands en het Engels. Kies er een en zeg wat je ervan vindt.',
    view: 'Bekijk',
    built: 'Gemaakt met',
    pages: 'Alle pagina’s: home, club, eerste ploeg, veteranen, nieuws, sponsors en contact.',
    skip: 'Naar de inhoud',
    screenshot: 'Startpagina van het ontwerp',
    foot: 'De inhoud komt uit Pages CMS en is in elk ontwerp dezelfde.',
  },
  en: {
    title: 'Pick a design',
    line: 'Seven directions for the same website. Each design holds every page, in Dutch and in English. Pick one and say what you think.',
    view: 'View',
    built: 'Made with',
    pages: 'Every page: home, club, first team, veterans, news, sponsors and contact.',
    skip: 'Skip to content',
    screenshot: 'Home page of the design',
    foot: 'The content comes from Pages CMS and is the same in every design.',
  },
};
