import { useStageView } from '@/lib/use-stage-view';
import type { AwardLook } from '@/three/awards/award';

type Options = {
  award: AwardLook;
  pedestal?: string;
  /** Its place on the shelf. */
  place?: number;
  /** In a story, it can be turned, and it arrives each time the window opens. */
  inStory?: boolean;
};

/** How much of it must be on screen before it pops in. */
const AUDIENCE = 0.28;

/** Draws one award on its pedestal. */
export function useAwardView({ award, pedestal, place = 0, inStory = false }: Options) {
  return useStageView({
    create: async (stage, still) => {
      const { createAwardView } = await import('@/three/awards/award-view');
      return createAwardView(stage, { award, pedestal, place, inStory, still });
    },
    visible: AUDIENCE,
    again: inStory,
  });
}
