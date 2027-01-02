'use client';

import { useEffect, useRef } from 'react';

/**
 * Keeps `--screen-height`, which full-screen sections are sized with. Browsers inside other apps
 * change the height of the page each time their bars slide away or come back. Sections that grew and
 * shrank with them would push the page around under the visitor's finger. So from the first touch on,
 * the height only changes together with the width, as when a phone is turned.
 */
export function ScreenHeight() {
  const ruler = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ruler.current) return;
    const { style } = document.documentElement;
    let isTouched = false;
    let width = 0;
    const touch = () => (isTouched = true);

    const sizes = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const size = entry.contentRect;
      if (isTouched && size.width === width) return;
      width = size.width;
      style.setProperty('--screen-height', `${size.height}px`);
    });
    sizes.observe(ruler.current);
    window.addEventListener('touchstart', touch, { once: true, passive: true });

    return () => {
      sizes.disconnect();
      window.removeEventListener('touchstart', touch);
      style.removeProperty('--screen-height');
    };
  }, []);

  return <div ref={ruler} className="pointer-events-none invisible fixed inset-x-0 top-0 h-svh" />;
}
