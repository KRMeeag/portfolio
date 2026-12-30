import type { ComponentProps } from 'react';
import { ui } from '@/lib/content';

type Props = Omit<ComponentProps<'a'>, 'target' | 'rel'>;

/** Opens in a new tab, and says so to people who can't see that. */
export function ExternalLink({ children, ...props }: Props) {
  return (
    <a {...props} target="_blank" rel="noopener">
      {children}
      <span className="sr-only"> ({ui.newTab})</span>
    </a>
  );
}
