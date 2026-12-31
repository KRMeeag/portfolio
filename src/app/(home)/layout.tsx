import type { ReactNode } from 'react';
import { ModePages } from '@/components/mode-change/mode-pages';
import { Skim } from '@/features/skim/skim';

/** Explore and Skim share this layout. It brings Skim along, so it can grow over Explore at once. */
export default function HomeLayout({ children }: { children: ReactNode }) {
  return <ModePages skim={<Skim />}>{children}</ModePages>;
}
