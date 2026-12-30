'use client';

import type { CaseStudySection } from '@/lib/content/options';
import type { Stop } from './blocks';
import styles from './section-links.module.css';
import { useReadingPosition } from './use-reading-position';

export type SectionLabels = Record<CaseStudySection, string>;

type Props = { label: string; sections: SectionLabels; stops: Stop[] };

/** The six sections in a row. The one being read is marked. */
export function SectionLinks({ label, sections, stops }: Props) {
  const current = stops[useReadingPosition(stops)]?.section;

  return (
    <nav aria-label={label} className={styles.links}>
      {Object.entries(sections).map(([id, name]) => (
        <a key={id} href={`#${id}`} aria-current={id === current ? 'step' : undefined}>
          {name}
        </a>
      ))}
    </nav>
  );
}
