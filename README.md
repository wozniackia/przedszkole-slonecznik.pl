# przedszkole-slonecznik.pl

Static Cloudflare Worker mirror of the live site at
[przedszkole-slonecznik.pl](https://przedszkole-slonecznik.pl) — Niepubliczne
Przedszkole Artystyczne "Słonecznik" w Lublinie.

Hosting only: no backend, no CMS. The whole site is pre-fetched static
HTML/CSS/JS/images in `public/`, served via a Cloudflare Worker through
the `ASSETS` binding (`src/worker.mjs`).

## Scripts

- `npm run dev` — local Worker dev server (wrangler)
- `npm run deploy` — deploy to Cloudflare
- `npm run diff -- <route> --local=<url>` — pixel-diff a route between
  the live original and a local/deployed copy (Playwright + pixelmatch)
