import type { Lang } from '../i18n';
import { meta as speeldag } from './speeldag/meta';
import { meta as gazet } from './gazet/meta';
import { meta as kantine } from './kantine/meta';
import { meta as avondmatch } from './avondmatch/meta';
import { meta as clubapp } from './clubapp/meta';
import { meta as affiche } from './affiche/meta';
import { meta as overdruk } from './overdruk/meta';
import { meta as programma } from './programma/meta';
import { meta as vertrekbord } from './vertrekbord/meta';

/** What the chooser knows about each design. The views live in each design's index.ts, imported only by its own route. */
export interface DesignMeta {
  slug: string;
  name: Record<Lang, string>;
  blurb: Record<Lang, string>;
  skills: string[];
  theme: string;
}

export const designList: DesignMeta[] = [speeldag, gazet, kantine, avondmatch, clubapp, affiche, overdruk, programma, vertrekbord];
