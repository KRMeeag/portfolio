import type { CSSProperties } from 'react';
import { Barcode } from '@/components/barcode';
import type { Loader } from '@/lib/content';
import { fill } from '@/lib/fill';
import { trackDelivery } from './delivery';
import styles from './loader.module.css';
import { Stamp } from './stamp';
import { useCountry } from './use-country';

type Props = {
  words: Pick<Loader, 'label' | 'steps' | 'amount' | 'failed'>;
  sender: { name: string; place: string };
  /** From 0 to 1. */
  progress: number;
  megabytes: number;
  hasFailed: boolean;
};

/** Who the parcel is from, who it is for, and where it is now. */
export function ShippingLabel({ words, sender, progress, megabytes, hasFailed }: Props) {
  const { label, steps, amount, failed } = words;
  const country = useCountry();
  const { step: current, travelled } = trackDelivery(progress);

  const stateOf = (step: number) => {
    if (step < current || progress >= 1) return 'done';
    if (step > current) return 'ahead';
    return hasFailed ? 'failed' : 'here';
  };

  return (
    <div className={styles.label}>
      <div className={styles.from}>
        <dl>
          <dt>{label.from}</dt>
          <dd className={styles.name}>{sender.name}</dd>
          <dd className={styles.place}>{sender.place}</dd>
        </dl>
        <Stamp />
      </div>
      <dl className={styles.to}>
        <div>
          <dt>{label.to}</dt>
          <dd>{label.you}</dd>
        </div>
        <div>
          <dt>{label.destination}</dt>
          <dd data-waiting={country === undefined}>{country ?? label.unknownPlace}</dd>
        </div>
        <Barcode className={styles.barcode} />
      </dl>
      <div className={styles.status} data-failed={hasFailed}>
        <strong>{hasFailed ? failed.status : steps[current]}</strong>
        <span>
          {fill(amount, {
            percent: Math.round(progress * 100),
            received: (progress * megabytes).toFixed(1),
            total: megabytes.toFixed(1),
          })}
        </span>
      </div>
      <div className={styles.line} style={{ '--travelled': travelled } as CSSProperties}>
        <ol>
          {steps.map((step, index) => (
            <li key={step} data-state={stateOf(index)}>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
      {hasFailed && <p className={styles.returned}>{failed.stamp}</p>}
    </div>
  );
}
