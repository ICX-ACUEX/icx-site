// Site settings that change between the demo and the live site.
// The contact values come from Satria's Alternative 5 (assets/js/config.js), which took them from Dr. Mohamed's website.

export interface SiteConfig {
  demo: boolean;
  whatsapp: string;
  phoneText: string;
  email: string;
}

export const config: SiteConfig = {
  /** Demo build: search engines are told not to index it. */
  demo: true,

  /** WhatsApp number that receives booking requests: country code + number, digits only. Also used for the phone link. */
  whatsapp: '966546054565',

  /** The same number as it is shown to visitors. */
  phoneText: '+966 54 605 4565',

  /** Contact e-mail shown on the diagnostic session page and in the footer. */
  email: 'admin@icx.sa',
};
