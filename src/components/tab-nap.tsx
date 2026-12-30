'use client';

import { useEffect } from 'react';

/** While the tab is in the background, its icon takes a nap. */
export function TabNap({ icon }: { icon: string }) {
  useEffect(() => {
    let awake: [HTMLLinkElement, string][] = [];
    const change = () => {
      awake.forEach(([link, href]) => (link.href = href));
      awake = [];
      if (!document.hidden) return;
      const links = document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]');
      awake = [...links].map((link) => [link, link.href]);
      links.forEach((link) => (link.href = icon));
    };
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, [icon]);

  return null;
}
