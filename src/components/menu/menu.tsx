'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { ModeLink } from '@/components/mode-change/mode-link';
import { ResumeLink } from '@/components/resume/resume-link';
import type { Mode } from '@/lib/routes';
import { playSound } from '@/lib/sound/sound';
import { useDisclosure } from '@/lib/use-disclosure';
import { currentSection } from './current-section';
import styles from './menu.module.css';

type Section = {
  id: string;
  label: string;
  color: string;
  pages: { label: string; href: string }[];
};

type Props = {
  labels: { button: string; navigation: string; resume: string };
  sections: Section[];
  resume: string;
  /** The other version of the site. */
  other: { label: string; mode: Mode };
  /** The switch for sound, on a page that has sound. */
  children?: ReactNode;
};

/** Milliseconds. The menu folds away before the page behind it changes. */
const FOLDS = 280;

/** Every part of the page, from one button. */
export function Menu({ labels, sections, resume, other, children }: Props) {
  const { open, toggle, close, dismiss, closeToButton, button, list, around } = useDisclosure({
    onDismiss: () => playSound('close'),
  });
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    if (!open) return;
    const ids = sections.map(({ id }) => id);
    const follow = () => setCurrent(currentSection(ids));
    window.addEventListener('scroll', follow, { passive: true });
    return () => window.removeEventListener('scroll', follow);
  }, [open, sections]);

  const fold = () => {
    close();
    return new Promise<void>((resolve) => setTimeout(resolve, FOLDS));
  };

  const press = () => {
    setCurrent(currentSection(sections.map(({ id }) => id)));
    playSound(open ? 'close' : 'menu');
    toggle();
  };

  return (
    <div className={styles.menu} {...around}>
      {open && <div className={styles.outside} onClick={dismiss} />}
      <button
        {...button}
        className={styles.button}
        data-menu-button
        aria-label={labels.button}
        onClick={press}
      >
        <i />
        <i />
      </button>
      <nav {...list} aria-label={labels.navigation} className={styles.panel} data-open={open}>
        <ul>
          {sections.map(({ id, label, color, pages }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={styles.section}
                style={{ '--color': color } as CSSProperties}
                aria-current={current === id}
                onClick={close}
              >
                {label}
              </a>
              {pages.length > 0 && (
                <ul className={styles.pages}>
                  {pages.map((page) => (
                    <li key={page.href}>
                      <a href={page.href} onClick={close}>
                        {page.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        {children}
        <div className={styles.end}>
          <ResumeLink pdf={resume} beforeOpen={closeToButton}>
            {labels.resume}
          </ResumeLink>
          <ModeLink to={other.mode} before={fold}>
            {other.label}
          </ModeLink>
        </div>
      </nav>
    </div>
  );
}
