'use client';

import { useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';

type Options = {
  /** The visitor closed the list without choosing anything. */
  onDismiss?: () => void;
};

/** A button that shows a list under it. Escape closes the list, and so does moving on from it. */
export function useDisclosure({ onDismiss }: Options = {}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);
  const closeToButton = () => {
    close();
    button.current?.focus({ preventScroll: true });
  };

  const dismiss = () => {
    onDismiss?.();
    close();
  };

  return {
    open,
    toggle: () => setOpen(!open),
    close,
    dismiss,
    closeToButton,
    button: { ref: button, type: 'button', 'aria-expanded': open, 'aria-controls': id } as const,
    list: { id },
    /** For the element around both. */
    around: {
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key !== 'Escape' || !open) return;
        // Escape closes the list, and not also the window it is in.
        event.preventDefault();
        onDismiss?.();
        closeToButton();
      },
      onBlur: ({ currentTarget, relatedTarget }: FocusEvent) => {
        if (relatedTarget && !currentTarget.contains(relatedTarget)) close();
      },
    },
  };
}
