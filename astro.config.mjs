// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The public address of the site, used in canonical links and the sitemap.
// SITE_URL overrides it.
const site = process.env.SITE_URL || 'https://icx.sa';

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
