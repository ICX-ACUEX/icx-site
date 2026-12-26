# icx-site

Website for ICX (Ibtikarya Consulting Xcellence), in Arabic and English. Built from Satria's design "ICX - Website Demo, Alternative 5" and the sitemap of 26 December 2026 (draft for approval).

Demo: https://icx-site-demo.vercel.app

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
npm run check    # type check
```

Node 22.23.4 or newer.

## Pages

| Page | Arabic | English |
| --- | --- | --- |
| Home | `/` | `/en` |
| Advisory & governance | `/advisory` | `/en/advisory` |
| Odoo | `/odoo` | `/en/odoo` |
| Integration & projects | `/integration` | `/en/integration` |
| Artificial intelligence | `/ai` | `/en/ai` |
| Diagnostic session | `/diagnostic-session` | `/en/diagnostic-session` |

The addresses of the earlier demo (services, Virtual Office, Insights, About, Contact, Book a call, privacy, terms) redirect to the nearest new page (`vercel.json`).

## Where things are

| What | Where |
| --- | --- |
| Page content, Arabic with the English in `data-en` (Satria's markup) | `src/markup/*.html`, one file per page, plus `nav.html` and `footer.html` |
| Contact details (WhatsApp, phone, e-mail), demo switch | `src/config.ts` |
| Page addresses and menu names | `PAGES` in `src/lib/site.ts` |
| How a page is built in each language | `buildPage` in `src/lib/site.ts`, used by `src/pages/[...slug].astro` and `src/layouts/Base.astro` |
| Styles, fonts, logos | `public/assets/` (Satria's files, unchanged) |
| Scripts: demos, effects, sound | `public/assets/js/` (Satria's files; `site.js`, `fx.js` and `sound.js` changed for separate pages, see the note at the top of each) |
| Page not found | `public/404.html` (Satria's) |

The English pages are made at build time the way Satria's script did it in the browser: each `data-en` text replaces the Arabic inside its element. So to change a text, edit both the Arabic and its `data-en` in `src/markup/`. Links like `href="#odoo"` in the markup become page addresses (`/odoo`, `/en/odoo`).

To bring in a new version from Satria, compare his `index.html` section by section with the files in `src/markup/`. The only changes made to his markup: each page is its own file and marked as shown (`class="page on"`), the language button is a link, and the e-mail, phone and year are `{{placeholders}}` filled from `src/config.ts`.

## Before the site goes live on icx.sa

- Check with ICX: the "Odoo partner" claim, the eight AI agents, the Gartner and Prosci figures, the commercial registration and VAT numbers (from Satria's README), and the WhatsApp number in `src/config.ts`, which receives the booking requests.
- `demo: false` in `src/config.ts` lets search engines index the site; also set `SITE_URL=https://icx.sa` in the Vercel project.
- The booking form sends nothing itself: it prepares a WhatsApp message that the visitor sends.
- The video slot on the AI page waits for the real recording of the virtual office.

## Deploy

The demo is the Vercel project `icx-site-demo`, connected to this repository:

- A push to `main` deploys to https://icx-site-demo.vercel.app.
- A push to any other branch makes a preview deployment, so you can check a change first.
