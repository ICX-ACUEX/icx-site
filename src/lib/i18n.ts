import content from '../data/content.json';
import { config } from '../config';

export type Lang = 'ar' | 'en';
export type Text = { ar: string; en: string };

export const C = content;
export const P = content.pages;
export const U = content.ui;

export const LANGS: Lang[] = ['ar', 'en'];

export const PILLARS = ['management', 'financial', 'governance', 'digital'] as const;
export const PRODUCTS = ['virtual_office', 'whatsapp_agent', 'odoo'] as const;
export type Pillar = (typeof PILLARS)[number];
export type Product = (typeof PRODUCTS)[number];
export type ServiceKey = Pillar | Product;

/** Page keys and their path after the language prefix (sitemap, 24 December 2026). */
export const ROUTES = {
  home: '',
  about: 'about',
  management: 'services/management',
  financial: 'services/financial',
  governance: 'services/governance',
  digital: 'services/digital',
  whatsapp_agent: 'whatsapp-ai-agent',
  odoo: 'odoo',
  virtual_office: 'virtual-office',
  how: 'how-we-work',
  insights: 'insights',
  contact: 'contact',
  book: 'book-a-call',
  privacy: 'privacy',
  terms: 'terms',
} as const;
export type RouteKey = keyof typeof ROUTES;

/** Photo used for each page (as in the design). */
export const IMG: Record<string, string> = {
  management: 'management',
  financial: 'financial',
  governance: 'governance',
  digital: 'hero',
  virtual_office: 'virtual',
  whatsapp_agent: 'whatsapp',
  odoo: 'odoo',
  about: 'contact',
  how: 'management',
  insights: 'financial',
  contact: 'contact',
  book: 'virtual',
};

/** URL for a page in a language. Arabic is the default at "/", English lives under "/en". */
export function pathFor(lang: Lang, key: RouteKey, extra = ''): string {
  const parts = [lang === 'en' ? 'en' : '', ROUTES[key], extra].filter(Boolean);
  return '/' + parts.join('/');
}

/** Same page in the other language, for the language switch and hreflang. */
export function switchPath(path: string, to: Lang): string {
  const bare = path.replace(/^\/en(?=\/|$)/, '') || '/';
  if (to === 'ar') return bare;
  return bare === '/' ? '/en' : '/en' + bare;
}

export function useLang(lang: Lang) {
  const t = (o: Text | undefined | null) => (o ? o[lang] : '');
  const X = (ar: string, en: string) => (lang === 'ar' ? ar : en);
  const href = (key: RouteKey, extra = '') => pathFor(lang, key, extra);
  const name = (k: keyof typeof P) => t((P[k] as { title: Text }).title);
  return { lang, t, X, href, name, dir: lang === 'ar' ? 'rtl' : 'ltr' };
}

export const articles = () => (config.showInsights ? P.insights.articles : []);

export const whatsappHref = (text = '') =>
  config.whatsapp ? `https://wa.me/${config.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}` : '';
