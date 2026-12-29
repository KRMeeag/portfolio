'use client';

import { Tip, type TipProps } from '@/components/tip/tip';
import { useIsReturning } from '@/features/loader/returning-visit';

/** Long enough for the mini-me to arrive and say hello first. */
const DELAY = 3500;
/** Half of the hero has gone, and the visitor is reading something else. */
const LEAVES_AFTER = 0.5;

/** The tip waits until the parcel is open. */
export function HeroTip(props: TipProps) {
  return <Tip {...props} delay={DELAY} isReady={useIsReturning()} leavesAfter={LEAVES_AFTER} />;
}
