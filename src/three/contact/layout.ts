import type { ContactWay } from '@/lib/content/options';
import type { Frame } from '../figure/frame';
import type { BubblePlace } from '../figure/speech-bubble';
import type { LinksLayout } from './links';

type ContactLayout = {
  frame: Frame;
  /** The bubble with the hello. */
  bubble: BubblePlace;
  links: LinksLayout;
  /** The bubble with an icon: its width, and how far its tail stretches. */
  icon: { width: number; reach: Record<ContactWay, number> };
};

const FAR_REACH = { email: 296, linkedin: 220, github: 150 };

/** The text is under the mini-me. */
const above: ContactLayout = {
  frame: { top: 0.66, bottom: -0.98 },
  bubble: { x: 0.5, y: 0.72, width: 1.05 },
  links: {
    slots: { email: [-0.73, 0.12, 0.4], linkedin: [0.75, 0.42, 0.4], github: [0.74, -0.34, 0.6] },
    size: 0.58,
    makeRoom: { x: 0, y: 0.34 },
  },
  icon: { width: 1.62, reach: { email: 230, linkedin: 150, github: 70 } },
};

/** The text is on the left, over the picture. */
const beside: ContactLayout = {
  frame: { top: 0.17, bottom: -1.02, x: 0.53 },
  bubble: { x: 0.12, y: 0.96, width: 0.8 },
  links: {
    slots: { email: [0.09, -0.1, 0.4], linkedin: [0.88, 0.16, 0.4], github: [0.875, -0.56, 0.6] },
    size: 0.49,
    makeRoom: { x: -0.02, y: 0.16 },
  },
  icon: { width: 1.55, reach: FAR_REACH },
};

const besideWide: ContactLayout = {
  frame: { top: 0.41, bottom: -1.02, x: 0.45 },
  bubble: { x: 0.62, y: 0.66, width: 0.8 },
  links: {
    slots: { email: [0, -0.05, 0.4], linkedin: [0.857, 0.13, 0.4], github: [0.84, -0.54, 0.6] },
    size: 0.49,
    makeRoom: { x: -0.02, y: 0.2 },
  },
  icon: { width: 1.55, reach: FAR_REACH },
};

/** In pixels. The same as the largest breakpoint in `tokens.css`. */
export const WIDE = 1200;

export function contactLayout(isBeside: boolean, isWide: boolean) {
  if (!isBeside) return above;
  return isWide ? besideWide : beside;
}
