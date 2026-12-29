/** Every address on the site, in one place. */
export const routes = {
  explore: '/',
  skim: '/skim',
  caseStudy: (slug: string) => `/work/${slug}`,
  /** Says which country the visitor is in. */
  country: '/api/country',
};

/** The two versions of the site. */
export type Mode = 'skim' | 'explore';
