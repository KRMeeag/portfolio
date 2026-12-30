'use client';

import Link from 'next/link';
import { useEffect, useState, type CSSProperties } from 'react';
import { ResumeLink } from '@/components/resume/resume-link';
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
  other: { label: string; href: string };
};

/** Every part of the page, from one button. */
export function Menu({ labels, sections, resume, other }: Props) {
  const { open, toggle, close, closeToButton, button, list, around } = useDisclosure();
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    if (!open) return;
    const ids = sections.map(({ id }) => id);
    const follow = () => setCurrent(currentSection(ids));
    window.addEventListener('scroll', follow, { passive: true });
    return () => window.removeEventListener('scroll', follow);
  }, [open, sections]);

  const press = () => {
    setCurrent(currentSection(sections.map(({ id }) => id)));
    toggle();
  };

  return (
    <div className={styles.menu} {...around}>
      {open && <div className={styles.outside} onClick={close} />}
      <button {...button} className={styles.button} aria-label={labels.button} onClick={press}>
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
        <div className={styles.end}>
          <ResumeLink pdf={resume} beforeOpen={closeToButton}>
            {labels.resume}
          </ResumeLink>
          <Link href={other.href} onClick={close}>
            {other.label}
          </Link>
        </div>
      </nav>
    </div>
  );
}
