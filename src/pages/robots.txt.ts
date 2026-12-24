import type { APIRoute } from 'astro';
import { config } from '../config';

// The demo stays crawlable so search engines can read its "noindex" tag; the live site also lists the sitemap.
export const GET: APIRoute = ({ site }) => {
  const lines = ['User-agent: *', 'Allow: /'];
  if (!config.demo && site) lines.push('', `Sitemap: ${new URL('sitemap-index.xml', site).href}`);
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
