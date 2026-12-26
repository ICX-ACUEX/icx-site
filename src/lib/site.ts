// Builds the pages of the site from Satria's markup (src/markup/*.html), in Arabic and English.
//
// Satria's design is one page: each element carries its Arabic text, with the English text in a data-en
// attribute, and a script swaps them when the visitor presses EN. Here every page is built twice instead:
// Arabic at "/", English under "/en". The English build puts each data-en text in place of the Arabic, just as
// Satria's script did in the browser, so the markup stays close to Satria's and a new version from him is easy
// to bring in.

import { ELEMENT_NODE, parse } from 'ultrahtml';
import { querySelector } from 'ultrahtml/selector';
import { config } from '../config';
import navHtml from '../markup/nav.html?raw';
import footerHtml from '../markup/footer.html?raw';
import homeHtml from '../markup/home.html?raw';
import consultingHtml from '../markup/consulting.html?raw';
import odooHtml from '../markup/odoo.html?raw';
import projectsHtml from '../markup/projects.html?raw';
import aiHtml from '../markup/ai.html?raw';
import bookHtml from '../markup/book.html?raw';

export type Lang = 'ar' | 'en';
export const LANGS: readonly Lang[] = ['ar', 'en'];

/**
 * The pages of the sitemap of 26 December 2026. The key is the section name in Satria's design
 * (#home, #consulting …); `path` is the page address after the language prefix; `name` is the menu label.
 */
export const PAGES = {
  home: { path: '', name: { ar: 'الرئيسية', en: 'Home' } },
  consulting: { path: 'advisory', name: { ar: 'الاستشارات والحوكمة', en: 'Advisory & governance' } },
  odoo: { path: 'odoo', name: { ar: 'Odoo', en: 'Odoo' } },
  projects: { path: 'integration', name: { ar: 'التكامل والمشاريع', en: 'Integration & projects' } },
  ai: { path: 'ai', name: { ar: 'الذكاء الاصطناعي', en: 'Artificial intelligence' } },
  book: { path: 'diagnostic-session', name: { ar: 'جلسة تشخيص', en: 'Diagnostic session' } },
} as const;
export type PageKey = keyof typeof PAGES;
export const PAGE_KEYS = Object.keys(PAGES) as PageKey[];

const MARKUP: Record<PageKey, string> = {
  home: homeHtml,
  consulting: consultingHtml,
  odoo: odooHtml,
  projects: projectsHtml,
  ai: aiHtml,
  book: bookHtml,
};

/** The four practice pages shown in the slider on Home, in Satria's order. */
const SLIDES = ['consulting', 'odoo', 'projects', 'ai'] as const;

const SITE_NAME = { ar: 'ICX — ابتكارية للتميز الاستشاري', en: 'ICX — Ibtikarya Consulting Xcellence' };

/** Home page description: the Arabic one from Satria's page, the English one from its structured data. */
const HOME_DESCRIPTION = {
  ar: 'ICX — ابتكارية للتميز الاستشاري: استشارات إدارية ومالية وحوكمة، تطبيق Odoo وإدارته، تكامل الأنظمة، ووكلاء ذكاء اصطناعي يعملون في إدارات المنشأة. الرياض، المملكة العربية السعودية.',
  en: 'ICX, Ibtikarya Consulting Xcellence: management, financial and governance consulting, Odoo implementation and managed services, systems integration, and AI agents working inside company departments. Riyadh, Saudi Arabia.',
};

/** Page address in a language: Arabic is the default at "/", English lives under "/en". */
export function pathFor(lang: Lang, key: PageKey): string {
  const p = PAGES[key].path;
  if (lang === 'en') return p ? `/en/${p}` : '/en';
  return `/${p}`;
}

export interface Slide {
  page: PageKey;
  href: string;
  ey: string;
  h: string;
}

export interface BuiltPage {
  lang: Lang;
  key: PageKey;
  path: string;
  title: string;
  description: string;
  nav: string;
  main: string;
  footer: string;
  /** Home only: the slider is built from the headers of the four practice pages. */
  slides?: Slide[];
}

export function buildPage(lang: Lang, key: PageKey): BuiltPage {
  const other: Lang = lang === 'ar' ? 'en' : 'ar';
  const vars: Record<string, string> = {
    email: config.email,
    phone: config.phoneText,
    whatsapp: config.whatsapp,
    year: String(new Date().getFullYear()),
    otherPath: pathFor(other, key),
    otherLang: other,
    otherName: other === 'en' ? 'English' : 'العربية',
    otherLabel: other === 'en' ? 'EN' : 'عربي',
  };
  const prepare = (html: string) => links(fill(localize(html, lang), vars), lang);

  let main = prepare(MARKUP[key]);
  // The current page is marked in the menu; the diagnostic session has the gold button there instead of a menu item.
  const menu = prepare(navHtml);
  const nav = menu.includes(`data-r="${key}"`)
    ? replaceOnce(menu, `data-r="${key}"`, `data-r="${key}" class="on" aria-current="page"`)
    : replaceOnce(menu, `class="btn" href="${pathFor(lang, key)}"`, `class="btn" href="${pathFor(lang, key)}" aria-current="page"`);
  const footer = prepare(footerHtml);
  let slides: Slide[] | undefined;

  if (key === 'home') {
    // Home shows the first five Odoo findings; Satria's script copied them from the Odoo page.
    const rows = firstRows(localize(odooHtml, lang), '#regFull', 5);
    main = replaceOnce(main, '<tbody id="regHome"></tbody>', `<tbody id="regHome">${links(rows, lang)}</tbody>`);
    slides = SLIDES.map((page) => {
      const html = localize(MARKUP[page], lang);
      return { page, href: pathFor(lang, page), ey: inner(html, '.ph .ey') ?? '', h: inner(html, '.ph h1') ?? '' };
    });
  }

  const description =
    key === 'home' ? HOME_DESCRIPTION[lang] : (text(main, '.ph p') ?? text(main, '.ph h1') ?? HOME_DESCRIPTION[lang]);
  const title = key === 'home' ? SITE_NAME[lang] : `${PAGES[key].name[lang]} — ICX`;

  return { lang, key, path: pathFor(lang, key), title, description, nav, main, footer, slides };
}

// ---------- the build steps ----------

interface El {
  type: number;
  name: string;
  attributes: Record<string, string>;
  children?: El[];
  loc: { start: number; end: number }[];
}

interface Edit {
  start: number;
  end: number;
  text: string;
}

/** Placeholders for < and > inside data-en while the parser reads the markup (Unicode private use characters). */
const LT = '\uE000';
const GT = '\uE001';

/**
 * Arabic: drops the data-en attributes. English: also puts each data-en text in place of the element's content.
 * Edits are made on the source text, so everything else stays exactly as Satria wrote it.
 */
export function localize(html: string, lang: Lang): string {
  // Some English texts hold markup (data-en="… <em>decisions</em> …"), which the parser takes for the end of the
  // tag. So the parser reads a copy where < and > inside data-en are swapped for one placeholder character each:
  // same length, so every position it reports still points into the real source.
  const masked = html.replace(/data-en="[^"]*"/g, (a) => a.replace(/</g, LT).replace(/>/g, GT));
  const unmask = (s: string) => s.replaceAll(LT, '<').replaceAll(GT, '>');
  const edits: Edit[] = [];
  const visit = (node: El) => {
    if (node.type === ELEMENT_NODE && 'data-en' in node.attributes) {
      const [open, close] = node.loc;
      const tag = html.slice(open.start, open.end);
      edits.push({ start: open.start, end: open.end, text: tag.replace(/\s+data-en="[^"]*"/, '') });
      if (lang === 'en') {
        const en = unmask(node.attributes['data-en']);
        const closing = close ? html.slice(close.start, close.end).replace(/\s/g, '') : '';
        if (closing !== `</${node.name}>`) throw new Error(`No closing tag for <${node.name} data-en="${en}">`);
        edits.push({ start: open.end, end: close.start, text: en });
        // The English text replaces everything inside, so nested data-en elements are gone (as in Satria's script).
        return;
      }
    }
    node.children?.forEach(visit);
  };
  visit(parse(masked) as El);
  edits.sort((a, b) => b.start - a.start);
  let out = html;
  for (const e of edits) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
}

/** Satria's links between sections (#odoo) become page addresses (/odoo or /en/odoo). */
function links(html: string, lang: Lang): string {
  return html.replace(/href="#(home|consulting|odoo|projects|ai|book)"/g, (_, k: PageKey) => `href="${pathFor(lang, k)}"`);
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Fills {{name}} with settings such as the e-mail and phone number. */
function fill(html: string, vars: Record<string, string>): string {
  return html.replace(/\{\{(\w+)\}\}/g, (m, k: string) => {
    if (!(k in vars)) throw new Error(`Unknown placeholder ${m}`);
    return escape(vars[k]);
  });
}

function replaceOnce(html: string, find: string, replace: string): string {
  const at = html.indexOf(find);
  if (at < 0 || html.indexOf(find, at + 1) >= 0) throw new Error(`Expected "${find}" exactly once`);
  return html.slice(0, at) + replace + html.slice(at + find.length);
}

/** The inner HTML of the first element that matches. */
function inner(html: string, selector: string): string | undefined {
  const node = querySelector(parse(html), selector) as El | undefined;
  if (!node || !node.loc[1]) return undefined;
  return html.slice(node.loc[0].end, node.loc[1].start).trim();
}

/** The plain text of the first element that matches. */
function text(html: string, selector: string): string | undefined {
  const h = inner(html, selector);
  return h === undefined ? undefined : h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

/** The first rows of a table body, as HTML. */
function firstRows(html: string, selector: string, n: number): string {
  const body = querySelector(parse(html), selector) as El | undefined;
  if (!body) throw new Error(`Not found: ${selector}`);
  const rows = (body.children ?? []).filter((c) => c.type === ELEMENT_NODE && c.name === 'tr').slice(0, n);
  return rows.map((r) => html.slice(r.loc[0].start, r.loc[1].end)).join('');
}
