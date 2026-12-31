'use client';

import type { ReactNode } from 'react';
import { Icon } from '@/components/icon/icon';
import { useDisclosure } from '@/lib/use-disclosure';
import styles from './actions.module.css';

type Props = { label: string; title: string; links: ReactNode[] };

/** The code of a project. It can be in more than one place, so the button opens a list. */
export function CodeMenu({ label, title, links }: Props) {
  const { open, toggle, close, button, list, around } = useDisclosure();

  return (
    <div className="relative" {...around}>
      {open && <div className="fixed inset-0" onClick={close} />}
      <button {...button} className={styles.code} onClick={toggle}>
        <Icon name="github" />
        {label}
        <span className="sr-only">, {title}</span>
        <Icon name="chevron" size={16} className={styles.chevron} />
      </button>
      <ul {...list} hidden={!open} className={styles.list}>
        {links.map((link, index) => (
          <li key={index}>{link}</li>
        ))}
      </ul>
    </div>
  );
}
