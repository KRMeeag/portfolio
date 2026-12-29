'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/icon/icon';
import type { Labels } from '@/lib/content/labels';
import { playSound } from '@/lib/sound/sound';
import { resumeDialog } from './resume-dialog-id';
import styles from './resume.module.css';

type Props = { labels: Labels['resume']; pdf: string; children: ReactNode };

export function ResumeDialog({ labels, pdf, children }: Props) {
  const heading = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);

  const zoom = () => {
    setZoomed(!zoomed);
    scroller.current?.scrollTo(0, 0);
  };

  return (
    <dialog
      ref={dialog}
      id={resumeDialog}
      aria-labelledby={heading}
      className={styles.dialog}
      onClose={() => setZoomed(false)}
    >
      <header className="flex h-17 flex-none items-center gap-2 pr-3 pl-5 sm:h-19 sm:gap-3 sm:pr-6 sm:pl-10">
        <h2 id={heading} className="mr-auto text-[1.375rem] font-bold sm:text-[1.625rem]">
          {labels.heading}
        </h2>
        <a
          href={pdf}
          download
          className={`${styles.button} bg-marigold px-4 text-outline sm:px-5`}
          onClick={() => playSound('done')}
        >
          <Icon name="download" size={18} />
          <span className="sm:hidden">{labels.downloadShort}</span>
          <span className="max-sm:hidden">{labels.download}</span>
        </a>
        <button
          type="button"
          data-close
          aria-label={labels.close}
          className={`${styles.button} w-12 bg-cream text-ink`}
          onClick={() => dialog.current?.close()}
        >
          <Icon name="close" size={18} />
        </button>
      </header>
      <div
        ref={scroller}
        tabIndex={0}
        role="group"
        aria-label={labels.page}
        className={styles.scroller}
      >
        <div className={styles.page} data-zoomed={zoomed}>
          {children}
        </div>
      </div>
      <button
        type="button"
        className={`${styles.button} ${styles.zoom} bg-ink px-5 text-cream`}
        onClick={zoom}
      >
        {zoomed ? labels.zoomOut : labels.zoomIn}
      </button>
    </dialog>
  );
}
