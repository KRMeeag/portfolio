import type { ReactNode } from 'react';
import { Logo } from '@/components/logo/logo';

type Props = { name: string; home: string; className?: string; children?: ReactNode };

/** The name on the left, and whatever the page needs on the right. */
export function Header({ name, home, className = '', children }: Props) {
  return (
    <header className={`flex h-15 items-center gap-3 px-4 md:h-22 md:gap-7 md:px-12 ${className}`}>
      <Logo name={name} href={home} />
      {children}
    </header>
  );
}
