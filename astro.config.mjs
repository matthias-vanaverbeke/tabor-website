import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// The site is served from https://matthias-vanaverbeke.github.io/tabor-website/
// When moving to a custom domain: set `site` to that domain and `base` to ''.
const site = 'https://matthias-vanaverbeke.github.io';
const base = '/tabor-website';

// Prefixes root-relative links and images in Markdown (e.g. /media/photo.jpg)
// with the base path, so content written in Pages CMS works on GitHub Pages.
function rehypeBase() {
  return (tree) => {
    const visit = (node) => {
      if (node.type === 'element' && node.properties) {
        for (const key of ['src', 'href']) {
          const value = node.properties[key];
          if (
            base &&
            typeof value === 'string' &&
            value.startsWith('/') &&
            !value.startsWith('//') &&
            !value.startsWith(base + '/')
          ) {
            node.properties[key] = base + value;
          }
        }
      }
      if (node.children) node.children.forEach(visit);
    };
    visit(tree);
  };
}

export default defineConfig({
  site,
  base,
  integrations: [react()],
  markdown: { rehypePlugins: [rehypeBase] },
});
