'use client';

import { useRef, type ComponentProps, type CSSProperties, type ReactNode } from 'react';
import { buttonStyles } from '@/components/button/button-styles';
import { Icon } from '@/components/icon/icon';
import { MiniMe } from '@/components/mini-me/mini-me';
import type { ExploreLabels } from '@/lib/content/labels';
import { fill } from '@/lib/fill';
import type { Picture } from '@/lib/pictures';
import { shortestWay } from '@/lib/shortest-way';
import { playSound } from '@/lib/sound/sound';
import type { Look } from '@/three/figure/load-figure';
import styles from './project-shelf.module.css';
import { Shelf, type ShelfBox } from './shelf';
import { ShelfWords } from './shelf-words';
import { ShowAndTell, type ShowAndTellHandle } from './show-and-tell/show-and-tell';
import { usePicked } from './use-picked';

export type ShelfProject = {
  id: string;
  title: string;
  brief: string;
  background: string;
  miniMe: Look & { picture: Picture; says: string };
  box: ShelfBox;
  /** For a project that isn't finished: what to press in place of "Learn more". */
  link?: ReactNode;
};

type Props = {
  words: { heading: string; intro: string; introOnPhone: string } & ExploreLabels['shelf'];
  projects: ShelfProject[];
  showAndTell: Omit<ComponentProps<typeof ShowAndTell>, 'ref' | 'index' | 'onChange'>;
};

/** The mini-me stands at the bottom of the section, cut off at the hips. */
const frame = { top: 0.42, bottom: -1 };
const idle = { hop: 0.7 };

/** One screen: a shelf of boxes, the words about the one in front, and the mini-me beside it. */
export function ProjectShelf({ words, projects, showAndTell }: Props) {
  const { index, pick, hasMoved } = usePicked(projects.map(({ id }) => id));
  const window = useRef<ShowAndTellHandle>(null);
  const { title, background, miniMe, link } = projects[index]!;
  const open = () => window.current?.open();
  const turnTo = (place: number) => {
    const next = (place + projects.length) % projects.length;
    if (next === index) return;
    playSound('turn', { direction: shortestWay(index, next, projects.length) });
    pick(next);
  };

  const action = link ?? (
    <button
      type="button"
      aria-haspopup="dialog"
      className={buttonStyles('light', 'small')}
      onClick={open}
    >
      {words.open}
      <span className="sr-only"> {fill(words.about, { title })}</span>
      <Icon name="arrow" size={16} />
    </button>
  );

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className={styles.section}
      data-unfinished={Boolean(link)}
      style={{ '--page-paper': background } as CSSProperties}
    >
      {projects.map(({ id }) => (
        <span key={id} id={id} className="absolute top-0" />
      ))}
      <header className={styles.header}>
        <h2 id="work-heading" className={`display ${styles.heading}`}>
          {words.heading}
        </h2>
        <p className={styles.intro}>
          <span className="max-md:hidden">{words.intro}</span>
          <span className="md:hidden">{words.introOnPhone}</span>
        </p>
      </header>
      <Shelf boxes={projects.map(({ box }) => box)} index={index} onPick={turnTo} onOpen={open} />
      <ShelfWords words={words} projects={projects} index={index} onPick={turnTo}>
        <div className="mt-[clamp(8px,0.018*var(--screen-height),18px)] max-md:hidden">
          {action}
        </div>
      </ShelfWords>
      <p aria-live="polite" className="sr-only">
        {hasMoved && title}
      </p>
      <div className={styles.company}>
        <div className={styles.miniMe}>
          <MiniMe
            look={miniMe}
            frame={frame}
            idle={idle}
            label={words.miniMe}
            picture={miniMe.picture}
            sizes="280px"
            pictureClassName={styles.flat}
            follows
          />
        </div>
        <div className={styles.beside}>
          <p className={styles.bubble}>
            {miniMe.says}
            <svg viewBox="0 0 24 20" aria-hidden="true" className={styles.tail}>
              <path d="M0 0H22L14 20Z" />
            </svg>
          </p>
          <div className="mt-3 md:hidden">{action}</div>
        </div>
      </div>
      <ShowAndTell {...showAndTell} ref={window} index={index} onChange={pick} />
    </section>
  );
}
