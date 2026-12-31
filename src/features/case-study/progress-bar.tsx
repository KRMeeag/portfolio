'use client';

import { useRef } from 'react';
import { HomeLink } from '@/components/home-link/home-link';
import { Icon } from '@/components/icon/icon';
import { fill } from '@/lib/fill';
import { useDisclosure } from '@/lib/use-disclosure';
import type { Stop } from './blocks';
import styles from './progress-bar.module.css';
import type { SectionLabels } from './section-links';
import { useReadingPosition } from './use-reading-position';

type Props = {
  back: { label: string; part: string };
  label: string;
  progress: string;
  sections: SectionLabels;
  stops: Stop[];
};

/** On a phone: where you are, and a way to the other sections. */
export function ProgressBar({ back, label, progress, sections, stops }: Props) {
  const bar = useRef<HTMLDivElement>(null);
  const { open, toggle, close, button, list, around } = useDisclosure();
  const names = Object.entries(sections);
  const reading = stops[useReadingPosition(stops)]?.section;
  const index = Math.max(
    0,
    names.findIndex(([id]) => id === reading),
  );

  const press = () => {
    // Before the bar reaches the top there may be no room for the list under it.
    if (!open) bar.current?.scrollIntoView();
    toggle();
  };

  return (
    <div ref={bar} className={styles.bar} {...around}>
      {open && <div className="fixed inset-0 -z-1" onClick={close} />}
      <div className="flex h-14 items-center gap-1 pr-4 pl-2">
        <HomeLink
          part={back.part}
          aria-label={back.label}
          className="grid size-11 place-items-center"
        >
          <Icon name="arrow" className="rotate-180" />
        </HomeLink>
        <button {...button} className={styles.toggle} onClick={press}>
          {names[index]?.[1]}
          <Icon name="chevron" size={18} />
        </button>
        <span className="text-[0.9375rem] font-semibold text-soft tabular-nums">
          {fill(progress, { current: index + 1, total: names.length })}
        </span>
      </div>
      <nav {...list} aria-label={label} hidden={!open} className={styles.list}>
        <ul>
          {names.map(([id, name]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={id === names[index]?.[0] ? 'step' : undefined}
                onClick={close}
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
