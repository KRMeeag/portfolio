import { progress, smooth } from '../lib/math';

const HOP = 0.3;
const moves = ['hop', 'tilt', 'tilt'] as const;

type Move = { kind: (typeof moves)[number]; startedAt: number; side: number };

/** Small things the mini-me does when nothing else happens: a hop, or a tilt of the head. */
export function createIdle({ every, hop }: { every: number; hop: number }) {
  let nextAt = 2.5 + Math.random() * 2.5;
  let move: Move | null = null;
  return {
    lift: 0,
    squash: 0,
    tilt: 0,
    stop() {
      move = null;
    },
    /** `isFree` is false while the mini-me is busy with something else. */
    update(now: number, isFree: boolean) {
      this.lift = 0;
      this.squash = 0;
      this.tilt = 0;
      if (!move && isFree && now > nextAt) {
        const kind = moves[Math.floor(Math.random() * moves.length)] ?? 'tilt';
        move = { kind, startedAt: now, side: Math.random() < 0.5 ? -1 : 1 };
        nextAt = now + every + Math.random() * 3;
      }
      if (!move) return;
      const age = now - move.startedAt;
      if (move.kind === 'tilt') {
        this.tilt = move.side * Math.sin(Math.PI * progress(age, 0, 1.7));
        if (age > 1.7) move = null;
        return;
      }
      const jump = Math.sin(Math.PI * progress(age, 0.12, 0.5));
      this.lift = HOP * hop * jump;
      if (age < 0.12) this.squash = 0.05 * smooth(progress(age, 0, 0.12));
      else if (age < 0.5) {
        this.squash = 0.05 * (1 - smooth(progress(age, 0.12, 0.2))) - 0.025 * jump;
      } else this.squash = 0.04 * Math.sin(Math.PI * progress(age, 0.5, 0.68));
      if (age > 0.68) move = null;
    },
  };
}
