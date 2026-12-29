import type { CSSProperties } from 'react';
import { Icon } from '@/components/icon/icon';
import type { ExploreLabels } from '@/lib/content/labels';
import { beatNames, type Beats } from './beats';
import styles from './speech.module.css';
import type { TourState } from './use-tour';

type Props = {
  words: ExploreLabels['showAndTell'];
  projects: { id: string; color: string; beats: Beats }[];
  tour: TourState;
};

/**
 * What the mini-me says: four short things about a project, one at a time. All of them are in the
 * same place, so the bubble is as tall as the longest and never changes size.
 */
export function Speech({ words, projects, tour }: Props) {
  const { current, isLastBeat, goOn } = tour;

  return (
    <div className={styles.bubble}>
      <div aria-live="polite" className={styles.stack}>
        {projects.flatMap(({ id, color, beats }, project) =>
          beatNames.map((name, beat) => {
            const content = beats[name];
            return (
              <div
                key={`${id} ${name}`}
                className={styles.beat}
                data-current={project === current.project && beat === current.beat}
                style={{ '--color': color } as CSSProperties}
              >
                <h4 className="display">{words.beats[name]}</h4>
                {'steps' in content ? (
                  <div className={styles.room}>
                    <ol className={styles.steps}>
                      {content.steps.map((step, index) => (
                        <li key={step.name} style={{ '--index': index } as CSSProperties}>
                          <b>{step.name}</b> {step.text}
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : (
                  <p>{content.text}</p>
                )}
              </div>
            );
          }),
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3.5">
        <ol aria-label={words.beats.label} className={styles.dots}>
          {beatNames.map((name, beat) => (
            <li key={name}>
              <button
                type="button"
                aria-label={words.beats[name]}
                aria-current={beat === current.beat ? 'step' : undefined}
                onClick={() => tour.goToBeat(beat)}
              >
                <i />
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className={styles.next} onClick={goOn}>
          {isLastBeat ? (
            <>
              <span className={styles.long}>{words.nextProject}</span>
              <span aria-hidden="true" className={styles.short}>
                {words.next}
              </span>
            </>
          ) : (
            words.next
          )}
          <Icon name="arrow" size={18} />
        </button>
      </div>
      <svg viewBox="0 0 46 34" aria-hidden="true" className={styles.tail}>
        <path d="M4 0h34c-2 14 0 24 8 34C28 32 12 22 4 0z" />
      </svg>
    </div>
  );
}
