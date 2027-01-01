'use client';

import {
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Icon } from '@/components/icon/icon';
import { MiniMe } from '@/components/mini-me/mini-me';
import type { ExploreLabels } from '@/lib/content/labels';
import { showDialog } from '@/lib/dialogs';
import type { Picture } from '@/lib/pictures';
import { shortestWay } from '@/lib/shortest-way';
import { playSound } from '@/lib/sound/sound';
import type { Look } from '@/three/figure/load-figure';
import { Actions } from './actions';
import { beatNames } from './beats';
import { PictureDeck, type Deck } from './picture-deck';
import styles from './show-and-tell.module.css';
import { Speech } from './speech';
import { useShowing } from './use-showing';
import { useTour } from './use-tour';

export type Shown = Deck & {
  title: string;
  color: string;
  background: string;
  miniMe: Look & { picture: Picture };
  teaser: string;
  caseStudy: string;
  code: ReactNode[];
};

export type ShowAndTellHandle = { open: () => void };

type Props = {
  ref: Ref<ShowAndTellHandle>;
  projects: Shown[];
  words: ExploreLabels['showAndTell'];
  pictureLabels: { open: string; close: string };
  /** The project in front on the shelf. The window opens with it, and turns the shelf along. */
  index: number;
  onChange: (index: number) => void;
};

/** It stands beside the picture, or under it on a phone. */
const frames = {
  wide: { top: 0.08, bottom: -0.93, x: 0.42 },
  phone: { top: 0.8, bottom: -0.62, x: 0.3 },
};
/** The same place on the page, for the tail of the speech bubble. */
const speaker = `${50 * (1 + frames.phone.x)}cqw`;
const idle = { every: 9 };
const STEPS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };

/** A window about one project: a picture, and the mini-me who says four short things about it. */
export function ShowAndTell({ ref, projects, words, pictureLabels, index, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const base = useTour({ projects: projects.length, beats: beatNames.length, onChange });
  const { current } = base;
  const showing = useShowing(current.beat);
  const { title, background, miniMe } = projects[current.project]!;

  const goToProject = (place: number) => {
    const project = (place + projects.length) % projects.length;
    const direction = shortestWay(current.project, project, projects.length);
    playSound('swap', { step: project, direction });
    base.goToProject(project);
    showing.show('changing');
  };
  const goToBeat = (beat: number) => {
    if (beat < 0 || beat >= beatNames.length) return;
    playSound('next', { step: beat });
    base.goToBeat(beat);
    showing.show('talking');
  };
  const goOn = () =>
    base.isLastBeat ? goToProject(current.project + 1) : goToBeat(current.beat + 1);
  const tour = { ...base, goToProject, goToBeat, goOn };

  useImperativeHandle(ref, () => ({
    open() {
      if (!dialog.current || dialog.current.open) return;
      base.start(index);
      showDialog(dialog.current, 'show');
      setIsOpen(true);
      showing.show('arriving');
    },
  }));

  const close = () => {
    setIsOpen(false);
    showing.stop();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = STEPS[event.key];
    if (step) goToBeat(current.beat + step);
  };

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      className={styles.window}
      style={{ '--page-paper': background, '--speaker': speaker } as CSSProperties}
      onClose={close}
      onKeyDown={onKeyDown}
    >
      <div className={styles.layout}>
        <h3 className={`display ${styles.title}`}>{title}</h3>
        <div className={styles.picture}>
          <PictureDeck projects={projects} tour={tour} labels={pictureLabels} />
        </div>
        <div className={styles.speech}>
          <Speech words={words} projects={projects} tour={tour} />
        </div>
        <div className={styles.miniMe}>
          <MiniMe
            look={miniMe}
            frame={showing.isPhone ? frames.phone : frames.wide}
            idle={idle}
            shadow="#000000"
            gesture={isOpen ? showing.gesture : null}
            label={words.miniMe}
            picture={miniMe.picture}
            sizes="(width < 61.25rem) 280px, 440px"
            pictureClassName={styles.flat}
            follows
            again
          />
        </div>
        <div className={styles.actions}>
          <Actions words={words} projects={projects} tour={tour} />
        </div>
        <button
          type="button"
          data-close
          aria-label={words.close}
          className={styles.close}
          onClick={() => dialog.current?.close()}
        >
          <Icon name="close" size={18} />
        </button>
      </div>
    </dialog>
  );
}
