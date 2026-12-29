import styles from './hero.module.css';

type Props = { greeting: string; lines: string[]; current: number; previous?: number };

/** The lines share one spot. Screen readers get the whole introduction from the page's heading. */
export function TraitLines({ greeting, lines, current, previous }: Props) {
  const stateOf = (index: number) => {
    if (index === current) return 'in';
    return index === previous ? 'out' : 'waiting';
  };

  return (
    <div aria-hidden="true">
      <p className={styles.greeting}>{greeting}</p>
      <div className={styles.lines}>
        {lines.map((line, index) => (
          <span key={line} data-state={stateOf(index)}>
            {line}
          </span>
        ))}
      </div>
    </div>
  );
}
