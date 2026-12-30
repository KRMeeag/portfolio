import { edgeShape, REACH, tears } from './edges';
import styles from './tear.module.css';

const HEIGHT = REACH.lid + REACH.slot;
/** The edge repeats, so it also reaches the sides of a very wide screen. */
const REPEATS = [0, 1, 2, 3, 4];

/** The torn paper along one side of the slot, in the version for wide and for narrow screens. */
export function TornEdge({ side }: { side: 'top' | 'bottom' }) {
  return Object.entries(tears).map(([size, tear]) => {
    const { lid, core } = edgeShape(tear[side], tear.width, side);
    const id = `torn-${size}-${side}`;
    return (
      <svg
        key={size}
        viewBox={`0 0 ${tear.width * REPEATS.length} ${HEIGHT}`}
        className={styles.edge}
        data-size={size}
        data-side={side}
        aria-hidden="true"
      >
        <g id={id}>
          <path d={core} className={styles.core} />
          <path d={lid} className={styles.lid} />
        </g>
        {REPEATS.slice(1).map((repeat) => (
          <use key={repeat} href={`#${id}`} x={repeat * tear.width} />
        ))}
      </svg>
    );
  });
}
