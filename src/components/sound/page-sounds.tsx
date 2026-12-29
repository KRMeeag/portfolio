'use client';

import { useEffect } from 'react';
import { countRequests, isSoundOn, loadPlayer, playSound, unmute } from '@/lib/sound/sound';

const findControl = ({ target }: Event) =>
  target instanceof Element ? target.closest('a[href], button') : null;

/**
 * Lets a page be heard. Every link and button gets a small sound here. Parts that open, turn or
 * step through something play their own, and then this one stays silent.
 */
export function PageSounds() {
  useEffect(() => {
    const mute = unmute();
    if (isSoundOn()) loadPlayer().catch(() => {});

    let before = 0;
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && findControl(event)) playSound('press');
    };
    const beforeClick = () => {
      before = countRequests();
    };
    const afterClick = (event: MouseEvent) => {
      const control = findControl(event);
      // A window says itself that it closes, because Escape closes it too.
      const isSilent = control?.matches('[data-close], [data-own-sound]');
      if (!control || isSilent || countRequests() !== before) return;
      playSound(control.getAttribute('href')?.startsWith('#') ? 'go' : 'tap');
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('click', beforeClick, true);
    window.addEventListener('click', afterClick);
    return () => {
      mute();
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('click', beforeClick, true);
      window.removeEventListener('click', afterClick);
    };
  }, []);

  return null;
}
