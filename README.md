# FC Tabor Heverlee website

Astro site for the team, deployed to GitHub Pages and edited through [Pages CMS](https://pagescms.org).

- `npm install` then `npm run dev` to work locally.
- Every push to `main` builds and deploys via `.github/workflows/deploy.yml`.
- Content lives in `src/content/` (news, players, fixtures, sponsors) and `src/data/site.json`; the editing forms are defined in `.pages.yml`.
- Club colours are the `--primary` variables in `src/layouts/Layout.astro`.
