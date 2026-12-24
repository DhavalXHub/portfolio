import { sanitizeSiteOrigin } from '../utils/url';

export const siteConfig = {
  siteName: 'Dhaval Thakor',
  defaultTitle: 'Dhaval Thakor: computer science student building with AI',
  titleTemplate: '%s | Dhaval Thakor',
  defaultDescription:
    'Dhaval Thakor is a computer science student at Adani University, learning AI by building with it. See the work and try it yourself.',
  canonicalBaseUrl: sanitizeSiteOrigin(import.meta.env.VITE_SITE_URL),
  defaultOgImage: '/og/home.png',
  defaultOgImageAlt: 'The name Dhaval Thakor sculpted in dark metal and lit by one warm lamp',
};
