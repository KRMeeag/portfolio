import type { ReactNode } from 'react';
import { ArrowButton } from '@/components/button/arrow-button';
import type { ExploreLabels } from '@/lib/content/labels';
import { fill } from '@/lib/fill';
import styles from './project-shelf.module.css';

type Props = {
  words: ExploreLabels['shelf'];
  projects: { id: string; title: string; brief: string }[];
  index: number;
  onPick: (index: number) => void;
  children: ReactNode;
};

/**
 * The name and the brief of the project in front, with the buttons that turn the shelf. The words
 * of the others are in the same place, hidden, so nothing moves when they take their turn.
 */
export function ShelfWords({ words, projects, index, onPick, children }: Props) {
  return (
    <div className={styles.words}>
      <div className={styles.title}>
        <ArrowButton
          label={words.previous}
          direction="previous"
          className="size-11 md:size-13"
          onClick={() => onPick(index - 1)}
        />
        <div className={styles.stack}>
          {projects.map(({ id, title }, place) => (
            <h3 key={id} data-current={place === index} className={`display ${styles.name}`}>
              {title}
            </h3>
          ))}
        </div>
        <ArrowButton
          label={words.next}
          direction="next"
          className="size-11 md:size-13"
          onClick={() => onPick(index + 1)}
        />
      </div>
      <div className={`${styles.stack} ${styles.briefs}`}>
        {projects.map(({ id, brief }, place) => (
          <p key={id} data-current={place === index}>
            {brief}
          </p>
        ))}
      </div>
      {children}
      <div className={styles.dots}>
        {projects.map(({ id, title }, place) => (
          <button
            key={id}
            type="button"
            aria-label={fill(words.show, { title })}
            aria-current={place === index}
            onClick={() => onPick(place)}
          >
            <i />
          </button>
        ))}
      </div>
    </div>
  );
}
