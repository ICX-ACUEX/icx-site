# icx-site

Website for ICX (Ibtikarya Consulting Xcellence), in Arabic and English. Built from Satria's design "ICX - Website Demo, Alternative 5" and the sitemap of 26 December 2026 (draft for approval).

Address: https://icx.sa (demo: https://icx-site-demo.vercel.app)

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

Under "More" in the menu and in the footer (Satria's version of 26 December): About us `/about`, Management consulting `/management`, Financial consulting `/financial`, Governance `/governance`, Digital transformation and AI `/digital`, Virtual Office `/virtual-office`, WhatsApp AI agent `/whatsapp-agent`, How we work `/how-we-work`, Insights `/insights`, Contact `/contact`, and in the footer Privacy Policy `/privacy` and Terms of Use `/terms`; each also under `/en`.

The Virtual Office demo is at `/demo` (Arabic) and `/demo/en` (English), linked from the Virtual Office page, the menu and the footer. It is the one page whose English address does not start with `/en`; `/en/demo` forwards to it.

The few addresses of the earlier demo that changed (`/services/…`, `/whatsapp-ai-agent`, `/book-a-call`, `/insights/…`) redirect to the new page (`public/_redirects`).

## Where things are

| What | Where |
| --- | --- |
| Page content, Arabic with the English in `data-en` (Satria's markup) | `src/markup/*.html`, one file per page, plus `nav.html` and `footer.html` |
| Contact details (WhatsApp, phone, e-mail), social media links, demo switch | `src/config.ts` |
| Page addresses and menu names | `PAGES` in `src/lib/site.ts` |
| How a page is built in each language | `buildPage` in `src/lib/site.ts`, used by `src/pages/[...slug].astro` and `src/layouts/Base.astro` |
| Styles, fonts, logos | `public/assets/` (Satria's files, unchanged) |
| Scripts: demos, effects, sound | `public/assets/js/` (Satria's files; `site.js`, `fx.js` and `sound.js` changed for separate pages, see the note at the top of each) |
| Virtual Office demo, on its own page only | `public/assets/js/virtual-office-demo.js` (sample data at the top; `NAMES = false` shows job titles in place of the AI team's names), `public/assets/css/virtual-office-demo.css` (ours, 29 December 2026: a clickable copy of the real screens in place of Satria's chat demo) |
| Page not found | `public/404.html` (Satria's) |
| Smoothness: pausing animations off screen, demo placeholders, loading bar | `public/assets/css/perf.css`, `public/assets/js/perf.js` (ours, not Satria's) |

## Smoothness

- The animated background is drawn only while it is on screen, at about 30 frames a second and at most 1.5x pixel density, and not while the tab is hidden (`site.js`). Decorative CSS animations pause while their section is off screen (`perf.js`).
- Styles and scripts are loaded with a content hash in their address (`?v=…`, `Base.astro`) and kept by the browser for a year (`public/_headers`): a revisit loads nothing again unless a file changed. Pages themselves are checked with the server on each visit and come back as "not modified" when unchanged; Back and Forward show the page from memory.
- When the pointer rests on a link, Chrome and Edge prepare that page in advance (speculation rules in `Base.astro`), so it opens at once.
- The demos the script draws have a shimmering placeholder of the same size until they appear, and a thin gold bar shows at the top if a page takes more than a moment to open.

The English pages are made at build time the way Satria's script did it in the browser: each `data-en` text replaces the Arabic inside its element. So to change a text, edit both the Arabic and its `data-en` in `src/markup/`. Links like `href="#odoo"` in the markup become page addresses (`/odoo`, `/en/odoo`).

To bring in a new version from Satria, compare his `index.html` section by section with the files in `src/markup/`. The only changes made to his markup: each page is its own file and marked as shown (`class="page on"`), the language button is a link, and the e-mail, phone and year are `{{placeholders}}` filled from `src/config.ts`.

## To confirm with ICX

- Check with ICX: the "Odoo partner" claim, the eight AI agents, the Gartner and Prosci figures, the commercial registration and VAT numbers (from Satria's README), and the WhatsApp number in `src/config.ts`, which receives the booking requests.
- `demo: false` in `src/config.ts` lets search engines index the site; its address, https://icx.sa, is set in `astro.config.mjs`.
- The two forms prepare a WhatsApp message that the visitor sends, and e-mail a copy to admin@icx.sa through FormSubmit, an outside service (`emailCopy: true` in `src/config.ts`, turned on at ICX's request on 30 December 2026). Copies are delivered only after the link in FormSubmit's activation e-mail is clicked. The privacy page is still marked as a draft: ICX must approve it.
- The video slot on the AI page waits for the real recording of the virtual office.

## Deploy

icx.sa is hosted on Cloudflare Workers as static files (project `icx-site`), in the Cloudflare account that holds the icx.sa domain.

| File | What it does |
| --- | --- |
| `wrangler.jsonc` | Project name, output folder, page addresses, 404 page |
| `public/_redirects` | Redirects from the first demo's addresses |
| `public/_headers` | Security headers, caching, and `noindex` on the temporary `workers.dev` address |
| `.node-version` | Node version for the build |

To test it locally the way Cloudflare serves it: `npm run build`, then `npx wrangler dev`.

### Connect it once

1. In Cloudflare: Workers & Pages, create a project from the GitHub repository `icx-site`. Name `icx-site`, production branch `main`, build command `npm run build`, deploy command `npx wrangler deploy`.
2. Check the site on its `workers.dev` address.
3. Export the DNS records as a backup, then add `icx.sa` as a custom domain of the project. If Cloudflare reports a conflict, delete the `icx.sa` A record (the old site) and add it again. Leave every other record alone: they carry the e-mail and domain verification.
4. Keep the `www` CNAME to `icx.sa` and add a redirect rule from `www.icx.sa` to `https://icx.sa`. `_redirects` cannot do this.

After that, a push to `main` deploys to https://icx.sa.

### Vercel

The Vercel project `icx-site-demo` still deploys `main` to https://icx-site-demo.vercel.app (`vercel.json`). Until it is retired, change redirects and headers in both places.
