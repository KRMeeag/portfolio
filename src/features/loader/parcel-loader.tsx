'use client';

import Image from 'next/image';
import { useEffect, type ComponentProps } from 'react';
import { buttonStyles } from '@/components/button/button-styles';
import { Icon } from '@/components/icon/icon';
import { ModeLink } from '@/components/mode-change/mode-link';
import type { Loader } from '@/lib/content';
import type { Picture } from '@/lib/pictures';
import { HandlingMarks } from './handling-marks';
import styles from './loader.module.css';
import { ShippingLabel } from './shipping-label';
import { TearStrip } from './tear/tear-strip';
import { TornEdge } from './tear/torn-edge';
import { useShownProgress } from './use-shown-progress';

export type LoaderContent = {
  words: Loader;
  picture: Picture;
  sender: ComponentProps<typeof ShippingLabel>['sender'];
  megabytes: number;
};

type Props = LoaderContent & {
  hasFailed: boolean;
  /** How much has arrived, from 0 to 1. It is 1 only when everything is ready to be shown. */
  getProgress: () => number;
  /** The strip is off, and the parcel starts to open. */
  onOpen: () => void;
  onRetry: () => void;
  still: boolean;
};

/**
 * The loading screen: a parcel with a paper strip that tears off as the download goes on. When the
 * strip is off, the two halves of the lid swing open onto the page behind them.
 */
export function ParcelLoader(props: Props) {
  const { words, picture, sender, megabytes, hasFailed, getProgress, onOpen, onRetry, still } =
    props;
  const { shown, isSlow, isComplete, hasStarted } = useShownProgress(getProgress, !hasFailed);

  useEffect(() => {
    if (isComplete) onOpen();
  }, [isComplete, onOpen]);

  const skim = (
    <ModeLink to="skim" className={buttonStyles('solid', 'large')} data-skim-door>
      {words.skim}
      <Icon name="arrow" />
    </ModeLink>
  );

  return (
    <div className={styles.loader} data-open={isComplete} data-tearing={hasStarted}>
      <div className={styles.lid} data-side="top">
        <div className={styles.front}>
          {hasStarted && <TornEdge side="top" />}
          <div className={styles.top} data-failed={hasFailed}>
            <p className={styles.title}>
              {hasFailed ? (
                words.failed.heading
              ) : (
                <>
                  {words.loading}
                  <span className={styles.dots} aria-hidden="true">
                    <i>.</i>
                    <i>.</i>
                    <i>.</i>
                  </span>
                </>
              )}
            </p>
            <p className={styles.lead} role="status">
              {hasFailed ? words.failed.text : isSlow ? words.slow : words.hurry}
            </p>
            {hasFailed ? (
              <div className={styles.choices}>
                {skim}
                <button
                  type="button"
                  className={buttonStyles('outline', 'large')}
                  onClick={onRetry}
                >
                  {words.failed.retry}
                </button>
              </div>
            ) : (
              <div className={styles.shortcut}>
                {isSlow && (
                  <span className={styles.peek}>
                    <Image {...picture} alt="" sizes="6rem" loading="eager" />
                  </span>
                )}
                {skim}
              </div>
            )}
          </div>
        </div>
        <div className={styles.back} />
      </div>
      <div className={styles.lid} data-side="bottom" aria-hidden="true">
        <div className={styles.front}>
          {hasStarted && <TornEdge side="bottom" />}
          <ShippingLabel
            words={words}
            sender={sender}
            progress={shown}
            megabytes={megabytes}
            hasFailed={hasFailed}
          />
          <HandlingMarks marks={words.marks} />
        </div>
        <div className={styles.back} />
      </div>
      {hasStarted && (
        <TearStrip
          progress={shown}
          state={isComplete ? 'off' : hasFailed ? 'stuck' : 'tearing'}
          still={still}
        />
      )}
      {!hasFailed && (
        <div
          role="progressbar"
          className="sr-only"
          aria-label={words.progress}
          aria-valuenow={Math.round(shown * 100)}
        />
      )}
    </div>
  );
}
