import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const text = z.string().nullish();
const num = z.number().nullish();
const team = z
  .string()
  .nullish()
  .transform((v) => v || 'Eerste ploeg');

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: text,
    titleEn: text,
    summaryEn: text,
    bodyEn: text,
    image: text,
  }),
});

const players = defineCollection({
  loader: glob({ pattern: '**/*.{yml,yaml}', base: './src/content/players' }),
  schema: z.object({
    name: z.string(),
    team,
    position: z.string(),
    photo: text,
  }),
});

const fixtures = defineCollection({
  loader: glob({ pattern: '**/*.{yml,yaml}', base: './src/content/fixtures' }),
  schema: z.object({
    opponent: z.string(),
    team,
    date: z.coerce.date(),
    time: text,
    home: z.boolean().nullish(),
    competition: text,
    location: text,
    goalsFor: num,
    goalsAgainst: num,
  }),
});

const spotlight = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/spotlight' }),
  schema: z.object({
    title: z.string(),
    start: z.coerce.date(),
    end: z.coerce.date().nullish(),
    time: text,
    location: text,
    summary: text,
    facebook: text,
    image: text,
    showFrom: z.coerce.date().nullish(),
    showUntil: z.coerce.date().nullish(),
    titleEn: text,
    summaryEn: text,
  }),
});

const sponsors = defineCollection({
  loader: glob({ pattern: '**/*.{yml,yaml}', base: './src/content/sponsors' }),
  schema: z.object({
    name: z.string(),
    logo: text,
    url: text,
  }),
});

export const collections = { news, players, fixtures, sponsors, spotlight };
