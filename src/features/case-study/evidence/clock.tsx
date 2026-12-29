import type { Evidence } from '@/lib/content';
import styles from './clock.module.css';

type Props = Pick<Extract<Evidence, { type: 'clock' }>, 'description' | 'pages' | 'ticks'>;

const minute = 60;

/** Pages that open at different moments, then ask for new numbers together, on the minute. */
export function Clock({ description, pages, ticks }: Props) {
  const minutes = ticks.slice(1).map((_, index) => index + 1);
  const at = (seconds: number) => ({
    left: `${((seconds / (minutes.length * minute)) * 100).toFixed(2)}%`,
  });

  return (
    <div role="img" aria-label={description} className={styles.clock}>
      {pages.map(({ label, opensAt }) => (
        <div key={label}>
          <b>{label}</b>
          <div className={styles.track}>
            <i style={at(opensAt)} />
            {minutes.map((count) => (
              <i key={count} data-together style={at(count * minute)} />
            ))}
          </div>
        </div>
      ))}
      <div className={styles.ticks}>
        {ticks.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>
    </div>
  );
}
