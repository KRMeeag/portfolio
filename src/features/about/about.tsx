import type { CSSProperties } from 'react';
import { MiniMe } from '@/components/mini-me/mini-me';
import { about } from '@/lib/content';
import { getPicture } from '@/lib/pictures';
import styles from './about.module.css';

const { background, heading, lead, text, facts, miniMe } = about;
const colors = { '--board': background, '--window': miniMe.background } as CSSProperties;

/** Cropped at the waist, with room above for a hop. */
const frame = { top: 0.76, bottom: -1 };
/** The hops are lower here, because the window is close around it. */
const idle = { hop: 0.45 };

/** An ID card with a window, and the mini-me behind it. */
export function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className={styles.section} style={colors}>
      <div className={styles.card}>
        <div className={styles.window}>
          <MiniMe
            look={miniMe}
            frame={frame}
            idle={idle}
            label={miniMe.description}
            picture={getPicture(miniMe.picture)}
            sizes="(width < 56.25rem) 280px, 420px"
            pictureClassName={styles.picture}
          />
        </div>
        <div className="px-3 md:px-0 md:pr-10">
          <h2 id="about-heading" className={`display ${styles.heading}`}>
            {heading}
          </h2>
          <p className="mt-4.5 max-w-[34ch] text-[1.1875rem] leading-[1.42] font-semibold text-pretty md:mt-6.5 md:text-[1.4375rem]">
            {lead}
          </p>
          <p className="mt-4.5 max-w-[46ch] leading-[1.55] text-pretty text-prose md:text-lg">
            {text}
          </p>
          <dl
            className={`mt-6.5 grid gap-y-4.5 border-t-2 border-ink pt-5.5 md:mt-8.5 ${styles.facts}`}
          >
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-sm font-bold text-soft">{label}</dt>
                <dd className="mt-0.5 text-lg leading-[1.35] font-[650] text-balance">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
