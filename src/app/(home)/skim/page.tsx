import type { Metadata } from 'next';
import { JsonLd } from '@/components/json-ld';
import { VisitStart } from '@/features/loader/visit-start';
import { site, skim } from '@/lib/content';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { getProfile } from '@/lib/seo/profile';

export const metadata: Metadata = pageMetadata({
  ...skim.seo,
  type: 'profile',
  path: routes.skim,
  preview: `${site.name}. ${site.jobTitle}. ${site.availability}`,
});

/** What people see is in the layout. */
export default function Page() {
  return (
    <>
      <VisitStart mode="skim" />
      <JsonLd data={getProfile(routes.skim)} />
    </>
  );
}
