'use client';

import { useLastMode } from '@/components/home-link/last-mode';
import { PageSounds } from '@/components/sound/page-sounds';

/** A case study can be heard when it was opened from Explore. Skim and what it links to is silent. */
export function CaseStudySounds() {
  return useLastMode() === 'explore' && <PageSounds />;
}
