import Image from 'next/image';
import { errors } from '@/lib/content';
import { getPicture } from '@/lib/pictures';
import { TypedAddress } from './typed-address';
import styles from './not-found-scene.module.css';

const folder = '/images/errors';
const sizes = '(min-width: 56.25rem) 68vw, 146vw';
/* One line for each bar: where it starts and how wide it is. */
const barcode =
  'M0 0h2v40h-2zM4 0h2v40h-2zM7 0h1v40h-1zM9 0h2v40h-2zM12 0h3v40h-3zM17 0h1v40h-1zM19 0h2v40h-2zM24 0h1v40h-1zM27 0h1v40h-1zM31 0h1v40h-1zM33 0h1v40h-1zM35 0h3v40h-3zM41 0h1v40h-1zM44 0h1v40h-1zM47 0h2v40h-2zM52 0h1v40h-1zM54 0h3v40h-3zM59 0h3v40h-3zM64 0h1v40h-1zM67 0h2v40h-2zM70 0h3v40h-3zM74 0h3v40h-3zM78 0h3v40h-3zM83 0h2v40h-2zM88 0h2v40h-2zM93 0h3v40h-3zM99 0h2v40h-2zM103 0h1v40h-1zM106 0h4v40h-4z';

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
        <svg viewBox="0 0 112 40" className={styles.barcode} aria-hidden="true">
          <path d={barcode} fill="currentColor" />
        </svg>
        <dl className={styles.result}>
          <dt>{label.code}</dt>
          <dd>{label.status}</dd>
        </dl>
        <p className={styles.stamp}>{label.stamp}</p>
      </div>
    </div>
  );
}
