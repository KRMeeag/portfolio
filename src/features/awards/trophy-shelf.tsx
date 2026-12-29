'use client';

import { useRef, type CSSProperties, type ReactNode } from 'react';
import type { ExploreLabels } from '@/lib/content/labels';
import type { Picture } from '@/lib/pictures';
import type { AwardLook } from '@/three/awards/award';
import styles from './awards.module.css';
import { Cubby } from './cubby';
import { StoryWindow, type StoryWindowHandle } from './story-window';

type Theme = { background: string; ink: string };

export type Award = {
  title: string;
  event: string;
  when: string;
  theme: Theme;
  model: AwardLook & { picture: Picture };
  lead: string;
  pictures: (Picture & { alt: string })[];
  note?: string;
  parts: { heading: string; text: string }[];
  caseStudy?: { href: string; label: string };
};

type Props = {
  theme: Theme;
  awards: Award[];
  labels: ExploreLabels['awards'];
  pictureLabels: { open: string; close: string };
  /** The heading of the section. */
  children: ReactNode;
};

export function TrophyShelf({ theme, awards, labels, pictureLabels, children }: Props) {
  const story = useRef<StoryWindowHandle>(null);

  return (
    <section
      id="wins"
      aria-labelledby="wins-heading"
      className={styles.section}
      style={{ '--page-paper': theme.background, '--page-ink': theme.ink } as CSSProperties}
    >
      <div className="mx-auto max-w-336">
        {children}
        <ul className={styles.shelf}>
          {awards.map((award, index) => (
            <Cubby
              key={`${award.title} ${award.event}`}
              award={award}
              index={index}
              background={theme.background}
              open={labels.open}
              onOpen={() => story.current?.open(index)}
            />
          ))}
        </ul>
      </div>
      <StoryWindow ref={story} awards={awards} labels={labels} pictureLabels={pictureLabels} />
    </section>
  );
}
