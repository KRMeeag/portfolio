import type { ReactNode } from 'react';
import { RememberMode } from '@/components/home-link/last-mode';
import { SiteMenu } from '@/components/menu/site-menu';
import { ModeSwitch } from '@/components/mode-switch/mode-switch';
import { SoundButton } from '@/components/sound/sound-button';
import { ui } from '@/lib/content';
import type { Mode } from '@/lib/routes';

type Props = { mode: Mode; className?: string; children?: ReactNode };

/** The corner that Skim and Explore share: the switch between them, and the menu. Skim is silent. */
export function SiteControls({ mode, className = 'relative', children }: Props) {
  return (
    <div className={`flex items-center gap-2 md:gap-3 ${className}`}>
      <RememberMode mode={mode} />
      {mode === 'explore' && <SoundButton labels={ui.sound} className="max-md:hidden" />}
      <ModeSwitch mode={mode} />
      <SiteMenu mode={mode} />
      {children}
    </div>
  );
}
