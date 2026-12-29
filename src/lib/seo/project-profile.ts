import type { Project } from '@/lib/content';
import { routes } from '@/lib/routes';
import { absoluteUrl } from './site-url';

/** A project in the words of schema.org, by the person that the home page describes. */
export const getProjectProfile = ({ slug, title, caseStudy, links }: Project) => ({
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: title,
  description: caseStudy.lead,
  url: absoluteUrl(routes.caseStudy(slug)),
  keywords: caseStudy.builtWith,
  sameAs: links.map(({ url }) => url),
  creator: { '@type': 'Person', '@id': absoluteUrl('/#person') },
});
