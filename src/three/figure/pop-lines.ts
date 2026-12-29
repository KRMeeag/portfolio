import { easeOutCubic, progress } from '../lib/math';
import { createBurst } from './burst';

const LINES = {
  count: 14,
  widths: [0.17, 0.12],
  color: '#fff8ec',
  turn: 0.11,
  segments: 8,
} satisfies Parameters<typeof createBurst>[0];
const START = 0.03;
const END = 0.5;

/** The lines that shoot out from behind the mini-me when it pops in. */
export function createPopLines() {
  const burst = createBurst(LINES);
  return {
    group: burst.group,
    dispose: burst.dispose,
    /** `age` is the time since the pop, in seconds. */
    update(age: number, size: number) {
      const done = progress(age, START, END);
      burst.group.visible = done > 0 && done < 1;
      if (!burst.group.visible) return;
      const out = easeOutCubic(done);
      for (const { line, long, angle } of burst.lines) {
        // The lines that point up are shorter and gone sooner: the words are right above the head.
        const up = Math.max(0, Math.cos(angle)) ** 3;
        const reach = 1 - 0.36 * up;
        const own = Math.min(1, done * (1 + 1.7 * up));
        const length = (long ? 1.15 : 0.7) * reach * Math.sin(Math.PI * (0.18 + own * 0.82));
        line.visible = own < 1;
        line.position.y = (0.5 + out * (long ? 2.35 : 2) * (0.5 + 0.5 * reach)) * size;
        line.scale.set(size * (1 - 0.35 * own), Math.max(1e-4, size * length), 1);
      }
    },
  };
}
