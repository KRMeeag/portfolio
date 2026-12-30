import styles from './loader.module.css';

/** This side up, handle with care, keep dry: one drawing for each mark in loader.json. */
const drawings = [
  'M7 19V4M3 8l4-4 4 4M17 19V4M13 8l4-4 4 4M3 22h18',
  'M7 2h10l-1 7a4 4 0 0 1-8 0zM12 13v8M8 22h8M11 2l1.6 3.2-2 2 1.4 2.6',
  'M3 14a9 7.5 0 0 1 18 0zM12 14v5.5a2 2 0 0 1-4 0M6 2v2.5M12 1.5V4M18 2v2.5',
];

export function HandlingMarks({ marks }: { marks: string[] }) {
  return (
    <ul className={styles.marks}>
      {marks.map((mark, index) => (
        <li key={mark}>
          <svg viewBox="0 0 24 24">
            <path d={drawings[index]} />
          </svg>
          <span>{mark}</span>
        </li>
      ))}
    </ul>
  );
}
