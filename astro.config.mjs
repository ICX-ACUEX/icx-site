// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The public address of the site. The demo runs on Vercel; set SITE_URL when
// the site moves to icx.sa so canonical links and the sitemap follow it.
const site = process.env.SITE_URL || 'https://icx-site-demo.vercel.app';

export default defineConfig({
  site,
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'ar', locales: { ar: 'ar-SA', en: 'en' } },
      filter: (page) => !page.includes('/404'),
    }),
  ],
});
