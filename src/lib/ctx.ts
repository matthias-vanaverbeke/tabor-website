import { routes, ui, type Lang, type Page } from '../i18n';
import { url } from './util';

/** Links and labels for one page of one design in one language. */
export interface NavItem {
  key: Page;
  href: string;
  label: string;
  current: boolean;
}
export interface Ctx {
  lang: Lang;
  design: string;
  page: Page;
  t: (typeof ui)['nl'];
  /** The full menu, in order: Home, Club, Eerste ploeg, Veteranen, Nieuws, Sponsors, Contact. */
  nav: NavItem[];
  /** The same menu without "Home", for a footer list beside a home link. */
  menu: NavItem[];
  href: (page: Page) => string;
  postHref: (id: string) => string;
  /** This page in the other language. */
  other: { lang: Lang; label: string; href: string };
  /** The design chooser, in this language. */
  chooser: string;
  home: string;
  year: number;
}

export function makeCtx(lang: Lang, design: string, page: Page, opts: { altPath?: string } = {}): Ctx {
  const t = ui[lang];
  const otherLang: Lang = lang === 'nl' ? 'en' : 'nl';
  const href = (p: Page) => url(`/${design}${routes[p][lang]}`);
  const nav = (Object.keys(routes) as Page[]).map((key) => ({ key, href: href(key), label: t.nav[key], current: key === page }));
  return {
    lang,
    design,
    page,
    t,
    nav,
    menu: nav.filter((n) => n.key !== 'home'),
    href,
    postHref: (id) => url(`/${design}${routes.news[lang]}${id}/`),
    other: { lang: otherLang, label: t.other, href: url(`/${design}${opts.altPath ?? routes[page][otherLang]}`) },
    chooser: url(`${design.startsWith('backup/') ? '/backup' : ''}${lang === 'nl' ? '/' : '/en/'}`),
    home: href('home'),
    year: new Date().getFullYear(),
  };
}
