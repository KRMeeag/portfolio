'use client';

import {
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
} from 'react';
import { Icon } from '@/components/icon/icon';
import type { ExploreLabels } from '@/lib/content/labels';
import { showDialog } from '@/lib/dialogs';
import { fill } from '@/lib/fill';
import { playSound } from '@/lib/sound/sound';
import { Story, storyHeadingId } from './story';
import { StoryModel } from './story-model';
import styles from './story-window.module.css';
import type { Award } from './trophy-shelf';

export type StoryWindowHandle = { open: (index: number) => void };

type Props = {
  ref: Ref<StoryWindowHandle>;
  awards: Award[];
  labels: ExploreLabels['awards'];
  pictureLabels: { open: string; close: string };
};

const STEPS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
const barButton =
  'inline-flex min-h-11 items-center gap-2 px-1.5 font-bold underline-offset-5 hover:underline hover:decoration-2';

/** The story behind an award, next to the award itself. After the last story comes the first. */
export function StoryWindow({ ref, awards, labels, pictureLabels }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const { theme, model } = awards[index]!;

  const show = (next: number) => {
    setIndex(next);
    page.current?.scrollTo({ top: 0, behavior: 'instant' });
  };
  const stepTo = (place: number) => {
    const next = (place + awards.length) % awards.length;
    playSound('step', { step: next });
    show(next);
  };

  useImperativeHandle(ref, () => ({
    open(next) {
      show(next);
      if (dialog.current && !dialog.current.open) showDialog(dialog.current, 'award');
    },
  }));

  const onKeyDown = (event: KeyboardEvent) => {
    const step = STEPS[event.key];
    if (step) stepTo(index + step);
  };
  const closeBeside = (event: MouseEvent) => {
    if (event.target === event.currentTarget) dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={storyHeadingId(index)}
      className={styles.window}
      onKeyDown={onKeyDown}
      onClick={closeBeside}
    >
      <div className={styles.layout}>
        <div
          className={styles.model}
          style={{ background: theme.background, color: theme.ink } as CSSProperties}
        >
          <StoryModel
            key={index}
            model={model}
            label={fill(labels.model, { model: labels.models[model.kind] })}
          />
          <p className={styles.hint}>{labels.turn}</p>
        </div>
        <div className="flex min-h-0 flex-col">
          <div
            ref={page}
            role="region"
            aria-label={labels.story}
            tabIndex={0}
            className={styles.page}
          >
            {awards.map((award, place) => (
              <Story
                key={`${award.title} ${award.event}`}
                award={award}
                index={place}
                isShown={place === index}
                pictureLabels={pictureLabels}
              />
            ))}
          </div>
          <div className={styles.bar}>
            <button
              type="button"
              aria-label={labels.previousStory}
              className={barButton}
              onClick={() => stepTo(index - 1)}
            >
              <Icon name="arrow" size={16} className="rotate-180" />
              {labels.previous}
            </button>
            <p aria-live="polite" className="text-[0.9375rem] font-[650] text-soft tabular-nums">
              {fill(labels.position, { current: index + 1, total: awards.length })}
            </p>
            <button
              type="button"
              aria-label={labels.nextStory}
              className={barButton}
              onClick={() => stepTo(index + 1)}
            >
              {labels.next}
              <Icon name="arrow" size={16} />
            </button>
          </div>
        </div>
        <button
          type="button"
          data-close
          aria-label={labels.close}
          className={styles.close}
          onClick={() => dialog.current?.close()}
        >
          <Icon name="close" size={18} />
        </button>
      </div>
    </dialog>
  );
}
