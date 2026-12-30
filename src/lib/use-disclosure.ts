'use client';

import { useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';

/** A button that shows a list under it. Escape closes the list, and so does moving on from it. */
export function useDisclosure() {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);
  const closeToButton = () => {
    close();
    button.current?.focus({ preventScroll: true });
  };

  return {
    open,
    toggle: () => setOpen(!open),
    close,
    closeToButton,
    button: { ref: button, type: 'button', 'aria-expanded': open, 'aria-controls': id } as const,
    list: { id },
    /** For the element around both. */
    around: {
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key === 'Escape' && open) closeToButton();
      },
      onBlur: ({ currentTarget, relatedTarget }: FocusEvent) => {
        if (relatedTarget && !currentTarget.contains(relatedTarget)) close();
      },
    },
  };
}
