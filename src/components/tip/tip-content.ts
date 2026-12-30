import { ui } from '@/lib/content';
import { getPicture } from '@/lib/pictures';
import type { TipProps } from './tip';

/** What the mini-me says about the other version of the site. */
export function getTip(shownIn: 'skim' | 'explore'): TipProps {
  const { label, dismiss, [shownIn]: tip } = ui.tips;
  return {
    about: shownIn === 'skim' ? 'explore' : 'skim',
    labels: { tip: label, dismiss },
    text: tip.text,
    picture: getPicture(tip.picture),
  };
}
