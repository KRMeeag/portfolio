import type { StaticImageData } from 'next/image';
import Link from 'next/link';
import { site, ui } from '@/lib/content';
import styles from './logo.module.css';
import drawing from './logo.svg';

const { src } = drawing as StaticImageData;

/**
 * The hair and glasses, and the name in soft serif letters, in the colour of the text around it.
 * It fits its container: one line, then two, then the drawing alone.
 */
export function Logo({ href }: { href: string }) {
  return (
    <div className={styles.space}>
      <Link href={href} className={styles.logo} aria-label={`${site.name}, ${ui.footer.top}`}>
        <svg className={styles.mark} viewBox="18 14 724 688" aria-hidden="true">
          <use href={`${src}#mark`} />
        </svg>
        <svg className={styles.oneLine} viewBox="1.02 -21.85 214.64 26.7" aria-hidden="true">
          <use href={`${src}#one-line`} />
        </svg>
        <svg className={styles.twoLines} viewBox="-0.04 -14.78 87.73 35.31" aria-hidden="true">
          <use href={`${src}#two-lines`} />
        </svg>
      </Link>
    </div>
  );
}
