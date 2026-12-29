import type { CSSProperties } from 'react';
import type { Hero } from '@/lib/content';
import { fill } from '@/lib/fill';
import styles from './hero.module.css';

/** The first line stays a little longer, because the mini-me is still on its way. */
const ARRIVAL_SECONDS = 1;

type Props = {
  words: Hero['controls'];
  traits: Pick<Hero['traits'][number], 'label' | 'seconds'>[];
  current: number;
  isFirst: boolean;
  /** The mini-me is here, so the lines may start to change. */
  hasStarted: boolean;
  isPaused: boolean;
  /** Nothing changes while the hero is off the screen. */
  isInView: boolean;
  still: boolean;
  onPause: (isPaused: boolean) => void;
  onShow: (index: number) => void;
  onEnd: () => void;
};

/** One bar for each line. The bar that fills up is also the clock: when it is full, the next line comes. */
export function TraitControls(props: Props) {
  const {
    words,
    traits,
    current,
    isFirst,
    hasStarted,
    isPaused,
    isInView,
    still,
    onPause,
    onShow,
    onEnd,
  } = props;

  const stateOf = (index: number) => {
    if (index !== current) return index < current ? 'full' : 'empty';
    // With less movement there is no clock, so the bar only marks the place.
    if (still && isPaused) return 'full';
    return hasStarted ? 'filling' : 'empty';
  };

  return (
    <div className={styles.controls}>
      <button
        type="button"
        className={styles.pause}
        aria-label={isPaused ? words.play : words.pause}
        onClick={() => onPause(!isPaused)}
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d={isPaused ? 'M3 1.6v8.8l7.2-4.4z' : 'M2 1.5h2.6v9H2zM7.4 1.5H10v9H7.4z'} />
        </svg>
      </button>
      {traits.map(({ label, seconds }, index) => (
        <button
          key={label}
          type="button"
          className={styles.bar}
          aria-label={fill(words.show, { label })}
          aria-current={index === current}
          onClick={() => onShow(index)}
        >
          <span
            data-state={stateOf(index)}
            data-paused={isPaused || !isInView}
            style={
              { '--seconds': `${seconds + (isFirst ? ARRIVAL_SECONDS : 0)}s` } as CSSProperties
            }
            onAnimationEnd={onEnd}
          />
        </button>
      ))}
    </div>
  );
}
