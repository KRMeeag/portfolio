import { contact, site, skills } from '@/lib/content';
import { absoluteUrl } from './site-url';

/** Who the site is about, in the words of schema.org, for search engines. */
export const getProfile = (path: string) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: absoluteUrl(path),
  mainEntity: {
    '@type': 'Person',
    '@id': absoluteUrl('/#person'),
    name: site.name,
    alternateName: site.fullName,
    jobTitle: site.jobTitle,
    description: site.headline,
    url: absoluteUrl('/'),
    sameAs: contact.links.map(({ url }) => url),
    address: {
      '@type': 'PostalAddress',
      addressLocality: site.location.city,
      addressRegion: site.location.region,
      addressCountry: site.location.country,
    },
    worksFor: { '@type': 'Organization', name: site.employer },
    affiliation: { '@type': 'CollegeOrUniversity', name: site.school },
    knowsAbout: skills.groups.flatMap((group) => group.skills.map(({ name }) => name)),
  },
});
