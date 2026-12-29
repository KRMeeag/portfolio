'use client';

import { useEffect, useRef, useState } from 'react';
import { buttonStyles } from '@/components/button/button-styles';
import { Icon } from '@/components/icon/icon';
import { copyText } from '@/lib/copy-text';
import { playSound } from '@/lib/sound/sound';
import { useWays } from './ways';

const STAYS = 2200;
/** The mini-me writes for a moment. */
const PLAYS = 1900;

type Props = {
  email: string;
  labels: {
    copy: string;
    copied: string;
    /** What it copies, for people who can't see which text is beside it. */
    subject: string;
    done: string;
    failed: string;
  };
};

export function CopyEmail({ email, labels }: Props) {
  const { show, rest } = useWays();
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const isCopied = await copyText(email);
    playSound(isCopied ? 'done' : 'tap');
    setResult(isCopied ? 'copied' : 'failed');
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setResult(null), STAYS);
    if (!isCopied) return;
    show('email');
    rest(PLAYS);
  };

  return (
    <>
      <button
        type="button"
        data-own-sound
        onClick={copy}
        className={`${buttonStyles('tinted', 'small')} [@media(scripting:none)]:hidden`}
      >
        <Icon name={result === 'copied' ? 'check' : 'copy'} size={18} />
        <span>
          {result === 'copied' ? labels.copied : labels.copy}
          <span className="sr-only"> {labels.subject}</span>
        </span>
      </button>
      <span role="status" className={result === 'failed' ? 'basis-full font-semibold' : 'sr-only'}>
        {result === 'copied' && labels.done}
        {result === 'failed' && labels.failed}
      </span>
    </>
  );
}
