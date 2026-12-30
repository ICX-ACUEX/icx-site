// Site settings that change between the demo and the live site.
// The contact values come from Satria's Alternative 5 (assets/js/config.js), which took them from Dr. Mohamed's website.

export interface SiteConfig {
  demo: boolean;
  whatsapp: string;
  phoneText: string;
  email: string;
  emailCopy: boolean;
  social: { name: string; url: string }[];
}

export const config: SiteConfig = {
  /** true tells search engines not to index the site. */
  demo: false,

  /** WhatsApp number that receives booking requests: country code + number, digits only. Also used for the phone link. */
  whatsapp: '966546054565',

  /** The same number as it is shown to visitors. */
  phoneText: '+966 54 605 4565',

  /** Contact e-mail shown on the diagnostic session page and in the footer. */
  email: 'admin@icx.sa',

  /**
   * true also e-mails a copy of each form request to `email`, through FormSubmit (formsubmit.co, an outside service).
   * false: the forms only prepare a WhatsApp message. FormSubmit delivers nothing until the link in its activation
   * e-mail is clicked, so if `email` changes, send one test from /contact and click the new link.
   */
  emailCopy: true,

  /**
   * ICX's social media pages, in the order they are shown: in the footer of every page, on the contact page, and in the
   * company details that search engines read on the home page.
   */
  social: [
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/icx-ksa/' },
    { name: 'Instagram', url: 'https://www.instagram.com/icx_ksa/' },
    { name: 'TikTok', url: 'https://www.tiktok.com/@icxksa' },
    { name: 'YouTube', url: 'https://www.youtube.com/@icx_ksa' },
    { name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61598380852862' },
  ],
};
