'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';
import { routes, type Mode } from '@/lib/routes';
import { changeMode } from './mode-change';

type Props = Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> & {
  to: Mode;
  /** Puts away what is in front of the page. The change starts when it is done. */
  before?: () => Promise<void> | void;
};

/** A link to the other version of the site, which grows out of the switch or is pulled into it. */
export function ModeLink({ to, before, ...props }: Props) {
  const router = useRouter();
  const isHere = usePathname() === routes[to];

  return (
    <Link
      {...props}
      href={routes[to]}
      data-own-sound
      onNavigate={(event) => {
        if (isHere) return;
        event.preventDefault();
        const change = () => changeMode(to, (href) => router.push(href));
        const waits = before?.();
        if (waits) void waits.then(change);
        else change();
      }}
    />
  );
}
