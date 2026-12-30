'use client';

import { useEffect } from 'react';
import { buttonStyles } from '@/components/button/button-styles';
import errors from '@/content/errors.json';
import { RetryPage } from '@/features/errors/retry-page';

type Props = { error: unknown; retry: () => void };

/** One page did not open. The rest of the site still works. */
export default function PageError({ error, retry }: Props) {
  useEffect(() => console.error(error), [error]);

  return (
    <RetryPage hint={errors.notOpened.retryHint} action={errors.notOpened.retry} onAction={retry}>
      <a href="/" className={buttonStyles('outline', 'large')}>
        {errors.notOpened.home}
      </a>
    </RetryPage>
  );
}
