'use client';

import type { ComponentProps } from 'react';
import { routes } from '@/lib/routes';
import { useLastMode } from './last-mode';

type Props = Omit<ComponentProps<'a'>, 'href'> & {
  /** The part of the page to go to. Both versions of the site need it. */
  part: string;
};

/** A link back to Skim or Explore, whichever the visitor came from. */
export function HomeLink({ part, ...props }: Props) {
  return <a {...props} href={`${routes[useLastMode()]}#${part}`} />;
}
