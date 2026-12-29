import Image from 'next/image';
import { Barcode } from '@/components/barcode';
import { errors } from '@/lib/content';
import { getPicture } from '@/lib/pictures';
import { TypedAddress } from './typed-address';
import styles from './not-found-scene.module.css';

const folder = '/images/errors';
const sizes = '(min-width: 56.25rem) 68vw, 146vw';

/** The mini-me comes up between the back and the front of a parcel that went nowhere. */
export function NotFoundScene() {
  const { picture, label } = errors.notFound;

  return (
    <div className={styles.scene}>
      <Image {...getPicture(`${folder}/parcel-back.webp`)} alt="" sizes={sizes} loading="eager" />
      <Image
        {...getPicture(`${folder}/mini-me.webp`)}
        alt={picture}
        sizes={sizes}
        loading="eager"
        className={styles.miniMe}
      />
      <Image {...getPicture(`${folder}/parcel-front.webp`)} alt="" sizes={sizes} loading="eager" />
      <div className={styles.label}>
        <dl className={styles.address}>
          <div>
            <dt>{label.to}</dt>
            <dd>{label.you}</dd>
          </div>
          <div className="min-w-0">
            <dt>{label.destination}</dt>
            <dd>
              <TypedAddress />
            </dd>
          </div>
        </dl>
        <Barcode className={styles.barcode} />
        <dl className={styles.result}>
          <dt>{label.code}</dt>
          <dd>{label.status}</dd>
        </dl>
        <p className={styles.stamp}>{label.stamp}</p>
      </div>
    </div>
  );
}
