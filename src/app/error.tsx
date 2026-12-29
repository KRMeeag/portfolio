'use client';

import { useEffect } from 'react';
import { buttonStyles } from '@/components/button/button-styles';
import errors from '@/content/errors.json';
import { RetryPage } from '@/features/errors/retry-page';
import { routes } from '@/lib/routes';

type Props = { error: unknown; retry: () => void };

/** One page did not open. The rest of the site still works. */
export default function PageError({ error, retry }: Props) {
  useEffect(() => console.error(error), [error]);

  return (
    <RetryPage hint={errors.notOpened.retryHint} action={errors.notOpened.retry} onAction={retry}>
      <a href={routes.explore} className={buttonStyles('outline', 'large')}>
        {errors.notOpened.home}
      </a>
    </RetryPage>
  );
}
