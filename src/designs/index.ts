import type { Lang } from '../i18n';
import { meta as speeldag } from './speeldag/meta';
import { meta as gazet } from './gazet/meta';
import { meta as kantine } from './kantine/meta';
import { meta as avondmatch } from './avondmatch/meta';
import { meta as clubapp } from './clubapp/meta';
import { meta as affiche } from './affiche/meta';
import { meta as overdruk } from './overdruk/meta';
import { meta as vertrekbord } from './vertrekbord/meta';

/** What the chooser knows about each design. The views live in each design's index.ts, imported only by its own route. */
export interface DesignMeta {
  slug: string;
  name: Record<Lang, string>;
  blurb: Record<Lang, string>;
  skills: string[];
  theme: string;
}

/** The designs on the chooser, in the order they are numbered there. */
export const designList: DesignMeta[] = [speeldag, kantine, avondmatch, clubapp, affiche, vertrekbord];

/** Designs set aside after the first selection: still built, under /backup/<slug>/, listed only on /backup/ and not linked from the chooser. */
export const backupList: DesignMeta[] = [gazet, overdruk];
