import { Fragment } from 'react';
import type { Evidence } from '@/lib/content';
import styles from './diagram.module.css';

type Props = Pick<Extract<Evidence, { type: 'diagram' }>, 'description' | 'steps' | 'bothWays'>;

/** Boxes with arrows between them: side by side, or under each other when there is no room. */
export function Diagram({ description, steps, bothWays }: Props) {
  return (
    <div role="group" aria-label={description} className={styles.diagram}>
      {steps.map(({ name, tool, items }, index) => (
        <Fragment key={name}>
          {index > 0 && (
            <svg viewBox="0 0 48 24" className={styles.arrow} aria-hidden="true">
              <path d="M5 12h38M37 6l6 6-6 6" />
              {bothWays && <path d="M11 6l-6 6 6 6" />}
            </svg>
          )}
          <div className={styles.step}>
            <b>{name}</b>
            <span>{tool}</span>
            {items && (
              <ul>
                {items.map(({ text, mine }) => (
                  <li key={text} data-mine={mine}>
                    {text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Fragment>
      ))}
    </div>
  );
}
