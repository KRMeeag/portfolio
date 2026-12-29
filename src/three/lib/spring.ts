import { clamp } from './math';

type SpringOptions = { stiffness: number; damping: number; limit: number };

/** A value that swings back to zero after a push. */
export function createSpring({ stiffness, damping, limit }: SpringOptions) {
  let velocity = 0;
  return {
    value: 0,
    push(amount: number) {
      velocity += amount;
    },
    update(dt: number) {
      velocity += (-stiffness * this.value - damping * velocity) * dt;
      this.value = clamp(this.value + velocity * dt, -limit, limit);
    },
  };
}
