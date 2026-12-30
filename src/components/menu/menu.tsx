'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import { ResumeLink } from '@/components/resume/resume-link';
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
};

/** Every part of the page, from one button. */
export function Menu({ labels, sections, resume }: Props) {
  const panel = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    if (!open) return;
    const ids = sections.map(({ id }) => id);
    const follow = () => setCurrent(currentSection(ids));
    window.addEventListener('scroll', follow, { passive: true });
    return () => window.removeEventListener('scroll', follow);
  }, [open, sections]);

  const toggle = () => {
    setCurrent(currentSection(sections.map(({ id }) => id)));
    setOpen(!open);
  };
  const close = () => setOpen(false);
  const closeToButton = () => {
    close();
    button.current?.focus({ preventScroll: true });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) closeToButton();
  };
  const onBlur = ({ currentTarget, relatedTarget }: FocusEvent) => {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) close();
  };

  return (
    <div className={styles.menu} onKeyDown={onKeyDown} onBlur={onBlur}>
      {open && <div className={styles.outside} onClick={close} />}
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-label={labels.button}
        aria-expanded={open}
        aria-controls={panel}
        onClick={toggle}
      >
        <i />
        <i />
      </button>
      <nav id={panel} aria-label={labels.navigation} className={styles.panel} data-open={open}>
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
        </div>
      </nav>
    </div>
  );
}
