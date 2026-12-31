import type { CSSProperties } from 'react';
import { ZoomablePicture } from '@/components/picture-viewer/zoomable-picture';
import styles from './story.module.css';
import type { Award } from './trophy-shelf';

type Props = {
  award: Award;
  index: number;
  isShown: boolean;
  pictureLabels: { open: string; close: string };
};

/** Pictures in a story share one shape, whatever the file is. */
const shape = { '--shape': 16 / 9, '--radius': '14px' } as CSSProperties;

export const storyHeadingId = (index: number) => `story-${index}`;

/** What happened, and why. All of them are on the page, so search engines can read them too. */
export function Story({ award, index, isShown, pictureLabels }: Props) {
  const { title, event, when, lead, pictures, note, parts, caseStudy } = award;

  return (
    <article hidden={!isShown} className={styles.story}>
      <h3
        id={storyHeadingId(index)}
        className="pr-12 text-[2.125rem] display leading-[0.98] md:text-5xl"
      >
        {title}
      </h3>
      <p className="mt-2.5 text-base leading-[1.4] font-[650] text-soft">
        {event} <span aria-hidden="true">·</span> <span className="tabular-nums">{when}</span>
      </p>
      <p className="mt-5 text-[1.1875rem] leading-[1.42] font-semibold md:text-[1.4375rem]">
        {lead}
      </p>
      <div className={styles.pictures} style={shape}>
        {pictures.map(({ alt, ...picture }) => (
          <ZoomablePicture
            key={picture.src}
            picture={picture}
            alt={alt}
            background="var(--color-cream)"
            edge
            sizes="(width < 56.25rem) 46vw, 300px"
            labels={pictureLabels}
          />
        ))}
        {note && <p className={styles.note}>{note}</p>}
      </div>
      {parts.map(({ heading, text }) => (
        <section key={heading}>
          <h4 className="mt-6.5 mb-1.5 text-xl leading-tight font-extrabold">{heading}</h4>
          <p>{text}</p>
        </section>
      ))}
      {caseStudy && (
        <a
          href={caseStudy.href}
          className="mt-6.5 inline-flex min-h-11 items-center text-[1.0625rem] font-bold text-link"
        >
          {caseStudy.label}
        </a>
      )}
    </article>
  );
}
