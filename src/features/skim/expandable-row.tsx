'use client';

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '@/components/icon/icon';
import styles from './project.module.css';

type Props = {
  title: string;
  labels: { open: string; close: string };
  picture: ReactNode;
  words: ReactNode;
  children: ReactNode;
};

/** A project whose details open under it, so nothing above moves. */
export function ExpandableRow({ title, labels, picture, words, children }: Props) {
  const details = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !open) return;
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  return (
    <div onKeyDown={onKeyDown}>
      <div className="grid items-center gap-4 md:grid-cols-[minmax(0,1fr)_248px] md:gap-8 lg:grid-cols-[minmax(0,1fr)_336px] lg:gap-12">
        <div className="md:order-2">{picture}</div>
        <div>
          {words}
          <button
            ref={button}
            type="button"
            aria-expanded={open}
            aria-controls={details}
            className={styles.toggle}
            onClick={() => setOpen(!open)}
          >
            {open ? labels.close : labels.open}
            <span className="sr-only">: {title}</span>
            <Icon name="chevron" />
          </button>
        </div>
      </div>
      <div id={details} className={styles.details} data-open={open}>
        <div>
          <div className="pt-5 pb-2 md:pt-7.5 md:pb-3">{children}</div>
        </div>
      </div>
    </div>
  );
}
