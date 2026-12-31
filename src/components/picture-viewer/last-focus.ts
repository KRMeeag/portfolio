import type { Focus } from '@/lib/content/schemas/shared';

type Shown = { picture: string; focus: Focus };

/**
 * Where a picture was left, so it doesn't jump while it fades out. Before its turn, it waits where
 * it will start.
 */
export function lastFocus(shown: (Shown | undefined)[], position: number, picture: string) {
  const isPicture = (view: Shown | undefined) => view?.picture === picture;
  return (shown.slice(0, position + 1).findLast(isPicture) ?? shown.find(isPicture))?.focus;
}
