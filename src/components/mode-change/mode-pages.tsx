'use client';

import { usePathname } from 'next/navigation';
import { Fragment, Suspense, useLayoutEffect, useState, type ReactNode } from 'react';
import { routes } from '@/lib/routes';
import { useIsGrowing } from './growing';
import { announceDeparture } from './mode-change';

type Props = { skim: ReactNode; children: ReactNode };

/**
 * Holds the page, and Skim. While Skim grows, one screen of it lies over Explore. Both are out of
 * reach then, and the 3D of Explore rests, so that the movement is smooth.
 */
export function ModePages({ skim, children }: Props) {
  const isSkim = usePathname() === routes.skim;
  const isGrowing = useIsGrowing();
  // After a start in Explore, the code of Skim may still be on its way when someone asks for it.
  // After a start in Skim it is here, and waiting for it would only hide the text until scripts run.
  const [Frame] = useState(() => (isSkim ? Fragment : Suspense));

  useLayoutEffect(() => {
    if (!isSkim) return announceDeparture;
  }, [isSkim]);

  // The page is still where Explore was scrolled to.
  useLayoutEffect(() => {
    if (isGrowing) return () => window.scrollTo({ top: 0, behavior: 'instant' });
  }, [isGrowing]);

  return (
    <>
      <div inert={isGrowing}>{children}</div>
      {(isSkim || isGrowing) && (
        <Frame>
          <div
            className={isGrowing ? 'fixed inset-0 z-50 overflow-clip bg-cream' : undefined}
            data-cover={isGrowing || undefined}
            inert={isGrowing}
          >
            {skim}
          </div>
        </Frame>
      )}
    </>
  );
}
