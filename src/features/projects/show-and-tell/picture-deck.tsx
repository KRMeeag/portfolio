import type { CSSProperties } from 'react';
import { lastFocus } from '@/components/picture-viewer/last-focus';
import { ZoomablePicture } from '@/components/picture-viewer/zoomable-picture';
import type { Picture } from '@/lib/pictures';
import { beatNames, type Beats } from './beats';
import styles from './picture-deck.module.css';
import type { TourState } from './use-tour';

export type Deck = {
  id: string;
  beats: Beats;
  pictures: Record<string, Picture & { alt: string }>;
  pictureBackground: string;
};

type Props = {
  projects: Deck[];
  tour: Pick<TourState, 'current' | 'previous' | 'direction'>;
  labels: { open: string; close: string };
};

/** The pictures of every project, in one frame. A new project slides in and the old one out. */
export function PictureDeck({ projects, tour, labels }: Props) {
  const { current, previous, direction } = tour;

  const stateOf = (project: number) => {
    if (project === current.project) return previous ? `in-${direction}` : 'still';
    return project === previous?.project ? `out-${direction}` : 'away';
  };
  const beatOf = (project: number) =>
    [current, previous].find((visit) => visit?.project === project)?.beat ?? 0;

  return (
    <div className={`${styles.frame} [view-transition-name:project-picture]`}>
      {projects.map(({ id, beats, pictures, pictureBackground }, project) => {
        const shown = beatNames.map((name) => beats[name]);
        const beat = beatOf(project);
        const used = Object.entries(pictures).filter(([name]) =>
          shown.some(({ picture }) => picture === name),
        );
        return (
          <div
            key={id}
            className={styles.deck}
            data-state={stateOf(project)}
            inert={project !== current.project}
          >
            {used.map(([name, { alt, ...picture }]) => (
              <div
                key={name}
                className={styles.picture}
                data-shown={shown[beat]?.picture === name}
                style={{ '--ratio': picture.width / picture.height } as CSSProperties}
              >
                <ZoomablePicture
                  picture={picture}
                  alt={alt}
                  background={pictureBackground}
                  sizes="(width < 61.25rem) 180vw, 110vw"
                  focus={lastFocus(shown, beat, name)}
                  labels={labels}
                />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
