'use client';

import type { ComponentProps, MouseEvent } from 'react';
import { openDialog } from '@/lib/dialogs';
import { resumeDialog } from './resume-dialog-id';

type Props = Omit<ComponentProps<'a'>, 'href' | 'onClick'> & {
  pdf: string;
  beforeOpen?: () => void;
};

/** Shows the résumé on the page. Without JavaScript, or in a new tab, it is a link to the PDF. */
export function ResumeLink({ pdf, beforeOpen, children, ...props }: Props) {
  const open = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    beforeOpen?.();
    if (openDialog(resumeDialog, 'page')) event.preventDefault();
  };

  return (
    <a {...props} href={pdf} onClick={open}>
      {children}
    </a>
  );
}
