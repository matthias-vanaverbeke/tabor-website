import { getCollection } from 'astro:content';
import { makeCtx } from './ctx';
import { getData } from './data';
import { routes, type Lang, type Page } from '../i18n';

type View = 'Home' | 'News' | 'Post' | 'Team' | 'Fixtures' | 'Sponsors' | 'Contact';
export interface RouteProps {
  lang: Lang;
  page: Page;
  view: View;
  post?: any;
}
interface DesignModule {
  slug: string;
  views: Record<View, any>;
}

/** Every page of one design in both languages: /<page> and /en/<page>, plus every news post. */
export async function staticPaths() {
  const viewOf: Record<Page, View> = { home: 'Home', news: 'News', first: 'Team', vets: 'Team', fixtures: 'Fixtures', sponsors: 'Sponsors', contact: 'Contact' };
  const strip = (p: string) => p.replace(/^\/|\/$/g, '') || undefined;
  const news = await getCollection('news');
  const out: { params: { path: string | undefined }; props: RouteProps }[] = [];
  for (const lang of ['nl', 'en'] as Lang[]) {
    for (const page of Object.keys(routes) as Page[]) {
      out.push({ params: { path: strip(routes[page][lang]) }, props: { lang, page, view: viewOf[page] } });
    }
    for (const post of news) {
      out.push({ params: { path: strip(`${routes.news[lang]}${post.id}/`) }, props: { lang, page: 'news', view: 'Post', post } });
    }
  }
  return out;
}

/** The component and props for one route of one design. */
export async function resolve(design: DesignModule, props: RouteProps) {
  const { lang, page, view, post } = props;
  const data = await getData(lang);
  const otherLang: Lang = lang === 'nl' ? 'en' : 'nl';
  const ctx = makeCtx(lang, design.slug, page, { altPath: post ? `${routes.news[otherLang]}${post.id}/` : undefined });
  const team = page === 'first' ? data.teams[0] : page === 'vets' ? data.teams[1] : undefined;
  return { Component: design.views[view], props: { ctx, data, post, team } };
}
