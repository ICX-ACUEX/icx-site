// Site settings that change between the demo and the live site.
// Leave a contact value empty until ICX confirms it: the page then shows
// "to be added" instead of a made-up number.

export interface SiteConfig {
  demo: boolean;
  showInsights: boolean;
  whatsapp: string;
  email: string;
  phone: string;
  linkedin: string;
  bookingUrl: string;
}

export const config: SiteConfig = {
  /** Demo build: search engines are told not to index it, and the footer says it is a preview. */
  demo: true,

  /** Sitemap suggestion 3: show Insights only when the first three articles are approved. */
  showInsights: true,

  /** WhatsApp number in international format without "+" or spaces, e.g. 9665XXXXXXXX. */
  whatsapp: '',

  /** Address used in the draft privacy policy. */
  email: 'admin@icx.sa',

  /** Phone number as it should be shown, e.g. +966 5X XXX XXXX. */
  phone: '',

  /** Full LinkedIn company page address. */
  linkedin: '',

  /** A booking page (for example Cal.com). Empty: the built-in demo time picker is used. */
  bookingUrl: '',
};
