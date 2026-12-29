import { approach, clamp, easeInOut, easeOutBack, easeOutCubic, progress, TAU } from '../lib/math';
import type { FigureRig } from './load-figure';

const WAVES_PER_SECOND = 2.2;
const ARM_RATE = 18;
const SPEAKS_AT = 0.15;
const SPEAKS_UNTIL = 2.1;
const LENGTH = 2.55;
const LOWEST_ELBOW = -2.55;

type Greeting = { word: string; startsAt: number };

/** The hello: the elbow stays by the ribs, the forearm goes up and rocks, and the head tilts. */
export function createWave(speech: { say: (word: string) => void; stop: () => void }) {
  const arm = { raise: 0, fold: 0, rock: 0, flap: 0 };
  let greeting: Greeting | null = null;
  let hasSpoken = false;

  const stop = () => {
    greeting = null;
    speech.stop();
  };

  return {
    /** How far the head leans into the hello, and the small nod in it. */
    greet: 0,
    nod: 0,
    /** How open the waving hand is, 0 to 1. */
    open: 0,
    get isWaving() {
      return greeting !== null;
    },
    start(word: string, startsAt: number) {
      greeting = { word, startsAt };
      hasSpoken = false;
    },
    stop,
    update(now: number, dt: number, still: boolean) {
      const age = greeting ? now - greeting.startsAt : -1;
      const goal = { raise: 0, fold: 0, rock: 0, flap: 0 };
      this.greet = 0;
      this.nod = 0;
      if (greeting && age >= 0) {
        if (!hasSpoken && age >= SPEAKS_AT) {
          hasSpoken = true;
          speech.say(greeting.word);
        }
        if (!still) {
          const strength = progress(age, 0.4, 0.55) * (1 - progress(age, 1.75, 2));
          const angle = (age - 0.4) * TAU * WAVES_PER_SECOND;
          const nod = progress(age, 0.45, 1.25);
          goal.raise =
            easeOutBack(progress(age, 0.06, 0.46)) * (1 - easeInOut(progress(age, 2, 2.4)));
          goal.fold =
            easeOutCubic(progress(age, 0, 0.22)) * (1 - easeInOut(progress(age, 2.12, 2.55)));
          goal.rock = Math.sin(angle) * strength;
          goal.flap = Math.sin(angle - 0.9) * strength;
          this.greet = Math.max(
            0,
            easeOutBack(progress(age, 0, 0.42)) - easeInOut(progress(age, 1.9, 2.4)),
          );
          this.nod = Math.sin(nod * TAU) * (1 - nod);
        }
        if (age > SPEAKS_UNTIL) speech.stop();
        if (age > LENGTH) greeting = null;
      }
      const share = approach(ARM_RATE, dt);
      for (const key of ['raise', 'fold', 'rock', 'flap'] as const) {
        arm[key] += (goal[key] - arm[key]) * share;
      }
      this.open = clamp(arm.fold, 0, 1);
    },
    /** `fling` throws the arm out, for the entrance. */
    pose({ armRight, elbowRight, wristRight }: FigureRig, fling: number) {
      const { raise, fold, rock, flap } = arm;
      const tuck = clamp(fold, 0, 1) * (1 - clamp(raise, 0, 1));
      armRight.rotation.set(
        -0.15 * raise + 0.25 * fling,
        0.62 * raise + 1.2 * tuck,
        -0.75 * raise - 0.55 * fling,
      );
      const bend = Math.max(LOWEST_ELBOW, -1.82 * fold - 0.5 * tuck - 0.3 * rock - 0.95 * fling);
      elbowRight.rotation.set(0, 0, bend);
      wristRight.rotation.set(0, -1.5 * fold, -0.14 * flap);
    },
  };
}
