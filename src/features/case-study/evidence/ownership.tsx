import type { CSSProperties } from 'react';
import type { Evidence } from '@/lib/content';
import styles from './ownership.module.css';

type Props = Pick<Extract<Evidence, { type: 'ownership' }>, 'parts'>;

/** Who made what. The owner's own part is the large one. */
export function Ownership({ parts }: Props) {
  const others = parts.filter(({ mine }) => !mine).length;

  return (
    <ul
      className={styles.parts}
      data-alone={others === 0}
      style={{ '--others': others } as CSSProperties}
    >
      {parts.map(({ part, who, mine }) => (
        <li key={part} className={mine ? styles.mine : styles.other}>
          <b>{part}</b>
          <span>{who}</span>
        </li>
      ))}
    </ul>
  );
}
