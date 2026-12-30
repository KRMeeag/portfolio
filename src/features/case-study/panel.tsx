'use client';

import type { CSSProperties, ReactNode } from 'react';
import { ZoomablePicture } from '@/components/picture-viewer/zoomable-picture';
import type { Focus } from '@/lib/content/schemas/shared';
import type { Picture } from '@/lib/pictures';
import type { Stop } from './blocks';
import styles from './panel.module.css';
import { SectionLinks, type SectionLabels } from './section-links';
import { useReadingPosition } from './use-reading-position';

type Shown = { picture: string; focus: Focus } | { drawing: ReactNode };

type Props = {
  /** What the panel shows at each stop. A stop without anything keeps what is there. */
  stops: (Stop & { shows?: Shown })[];
  pictures: { name: string; picture: Picture; alt: string }[];
  background: string;
  labels: { links: string; open: string; close: string };
  sections: SectionLabels;
  children: ReactNode;
};

/** The screen that stays while the words scroll. It shows what they are about. */
export function Panel({ stops, pictures, background, labels, sections, children }: Props) {
  const position = Math.max(0, useReadingPosition(stops));
  const passed = stops.slice(0, position + 1);
  const current =
    passed.findLast(({ shows }) => shows) ?? stops.find(({ shows }) => shows) ?? stops[0];

  /** Where a picture was left, so it doesn't jump while it fades out. */
  const focusOf = (name: string) => {
    const views = (part: Props['stops']) =>
      part.flatMap(({ shows }) =>
        shows && 'picture' in shows && shows.picture === name ? [shows.focus] : [],
      );
    return views(passed).at(-1) ?? views(stops)[0];
  };

  return (
    <div className={styles.panel}>
      <div className={styles.screen}>
        <div className={styles.top}>{children}</div>
        {pictures.map(({ name, picture, alt }) => (
          <div
            key={name}
            className={styles.picture}
            data-shown={Boolean(
              current?.shows && 'picture' in current.shows && current.shows.picture === name,
            )}
            style={{ '--ratio': picture.width / picture.height } as CSSProperties}
          >
            <ZoomablePicture
              picture={picture}
              alt={alt}
              background={background}
              sizes="(min-width: 56.25rem) 100vw, 1px"
              focus={focusOf(name)}
              labels={labels}
            />
          </div>
        ))}
        {/* Screen readers find the drawings in the text, where they belong. */}
        {stops.map(
          ({ id, shows }) =>
            shows &&
            'drawing' in shows && (
              <div
                key={id}
                aria-hidden="true"
                className={styles.drawing}
                data-shown={id === current?.id}
              >
                {shows.drawing}
              </div>
            ),
        )}
        <div className={styles.links}>
          <SectionLinks label={labels.links} sections={sections} stops={stops} />
        </div>
      </div>
    </div>
  );
}
