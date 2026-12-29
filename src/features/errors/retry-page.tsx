'use client';

import { useState, type ReactNode } from 'react';
import { buttonStyles } from '@/components/button/button-styles';
import { Icon } from '@/components/icon/icon';
import contact from '@/content/contact.json';
import errors from '@/content/errors.json';
import site from '@/content/site.json';
import ui from '@/content/ui.json';
import { ErrorLayout } from './error-layout';
import styles from './error-layout.module.css';
import { ClosedParcel } from './closed-parcel';

type Props = { hint: string; action: string; onAction: () => void; children: ReactNode };

const words = errors.notOpened;
const [first = '', second = ''] = words.heading;

/**
 * One design for a page that did not open and for a whole site that did not.
 * It reads its words straight from the JSON files, because nothing else may have loaded.
 */
export function RetryPage({ hint, action, onAction, children }: Props) {
  const [busy, setBusy] = useState(false);

  const tryAgain = () => {
    if (busy) return;
    setBusy(true);
    onAction();
  };

  return (
    <ErrorLayout
      name={site.name}
      background="bg-cream"
      heading={[first, second]}
      text={
        <>
          <span>{words.text}</span> <span>{hint}</span>
        </>
      }
      scene={<ClosedParcel label={words.picture} tape={words.tape} />}
    >
      <title>{`${words.title} | ${site.name}`}</title>
      <div className={styles.buttons}>
        <button
          type="button"
          aria-disabled={busy}
          className={buttonStyles('solid', 'large')}
          onClick={tryAgain}
        >
          {busy ? words.busy : action}
          <Icon name="reload" className={busy ? 'animate-spin motion-reduce:animate-none' : ''} />
        </button>
        {children}
      </div>
      <ul className={styles.contacts}>
        <li>
          <a href={`mailto:${contact.email}`}>{contact.emailLabel}</a>
        </li>
        {contact.links.map(({ id, label, url }) => (
          <li key={id}>
            <a href={url} target="_blank" rel="noopener">
              {label}
              <span className="sr-only"> ({ui.newTab})</span>
            </a>
          </li>
        ))}
      </ul>
    </ErrorLayout>
  );
}
