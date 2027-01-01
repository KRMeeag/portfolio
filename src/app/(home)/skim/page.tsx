import type { Metadata } from 'next';
import { JsonLd } from '@/components/json-ld';
import { cardText } from '@/features/link-preview/card-words';
import { VisitStart } from '@/features/loader/visit-start';
import { skim } from '@/lib/content';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { getProfile } from '@/lib/seo/profile';

export const metadata: Metadata = pageMetadata({
  ...skim.seo,
  type: 'profile',
  path: routes.skim,
  preview: cardText,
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
