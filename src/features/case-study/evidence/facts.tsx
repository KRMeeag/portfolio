import type { Evidence } from '@/lib/content';
import styles from './facts.module.css';

type Props = Pick<Extract<Evidence, { type: 'facts' }>, 'facts'>;

export function Facts({ facts }: Props) {
  return (
    <dl className={styles.facts}>
      {facts.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
