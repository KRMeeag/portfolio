'use client';

import { useEffect } from 'react';
import { buttonStyles } from '@/components/button/button-styles';
import errors from '@/content/errors.json';
import resume from '@/content/resume.json';
import { RetryPage } from '@/features/errors/retry-page';
import '@/styles/globals.css';
import { bricolage } from './fonts';

/** Nothing opened, not even the layout, so this page brings its own document, styles and font. */
export default function SiteError({ error }: { error: unknown }) {
  useEffect(() => console.error(error), [error]);

  return (
    <html lang="en" className={bricolage.variable}>
      <body>
        <RetryPage
          hint={errors.notOpened.reloadHint}
          action={errors.notOpened.reload}
          onAction={() => window.location.reload()}
        >
          <a href={resume.pdf} className={buttonStyles('outline', 'large')}>
            {errors.notOpened.resume}
          </a>
        </RetryPage>
      </body>
    </html>
  );
}
