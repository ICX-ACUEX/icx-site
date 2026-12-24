# icx-site

Website for ICX (Ibtikarya Consulting Xcellence), in Arabic and English. Built from Satria's design "ICX Website Demo, Alternative 2" and the sitemap of 24 December 2026.

Demo: https://icx-site-demo.vercel.app

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
npm run check    # type check
```

Node 22.23.4 or newer.

## Where things are

| What | Where |
| --- | --- |
| All text, Arabic and English | `src/data/content.json` |
| Contact details, demo switch, Insights switch | `src/config.ts` |
| Page addresses | `ROUTES` in `src/lib/i18n.ts` |
| Pages | `src/views/` (one file per page type), routed by `src/pages/[...slug].astro` |
| Shared parts (header, footer, hero, cards) | `src/components/` |
| Styles | `src/styles/site.css` (part 2 is Satria's CSS, kept close to the original) |
| Menu, tabs, forms, booking days, motion | `src/scripts/site.ts` |
| Photos and logo | `src/assets/img/` (converted to WebP at build) |

Arabic is the default at `/`, right to left. English has the same pages under `/en`.

## Before the site goes live on icx.sa

In `src/config.ts`:

- `demo: false` lets search engines index the site and removes the preview note.
- `whatsapp`, `phone`, `linkedin`: fill in once ICX confirms them. Until then the WhatsApp button shows a short note and the contact page says "to be added".
- `email` is `admin@icx.sa`, taken from the design. Check that it exists.
- `showInsights: false` hides Insights until three approved articles replace the samples (sitemap suggestion 3).
- `bookingUrl`: a booking page such as Cal.com. Empty means the built-in demo time picker.

Also:

- Set `SITE_URL=https://icx.sa` in the Vercel project so links and the sitemap use the real address.
- The contact and booking forms are demos and send nothing. They need a form service or a small function before launch.
- The privacy policy and terms are drafts for ICX to review.
- The logo is temporary and the photos are AI generated.
- Copy added beyond Satria's design needs an Arabic review: Book a meeting, the four packages, common questions, About ("who we work with", "what we do not offer"), the Virtual Office sample answers, and the 404 page.
- No prices on the site until Dr. Mohamed decides.

## Deploy

The demo is the Vercel project `icx-site-demo`, connected to this repository:

- A push to `main` deploys to https://icx-site-demo.vercel.app.
- A push to any other branch makes a preview deployment, so you can check a change first.
