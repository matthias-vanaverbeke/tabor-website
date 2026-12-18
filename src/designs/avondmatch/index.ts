import Home from './Home.astro';
import News from './News.astro';
import Post from './Post.astro';
import Team from './Team.astro';
import Club from './Club.astro';
import Sponsors from './Sponsors.astro';
import Contact from './Contact.astro';
import { meta } from './meta';

export const design = { ...meta, views: { Home, Club, News, Post, Team, Sponsors, Contact } };
