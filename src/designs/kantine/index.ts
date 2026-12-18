import Home from './Home.astro';
import News from './News.astro';
import Post from './Post.astro';
import Team from './Team.astro';
import Fixtures from './Fixtures.astro';
import Sponsors from './Sponsors.astro';
import Contact from './Contact.astro';
import { meta } from './meta';

export const design = { ...meta, views: { Home, News, Post, Team, Fixtures, Sponsors, Contact } };
