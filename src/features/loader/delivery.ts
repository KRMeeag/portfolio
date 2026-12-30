/** How much must have arrived for each of the four steps on the label. */
const STEPS = [0, 0.34, 0.8, 1];

/** Where the parcel is: its step, and how far along the line it has travelled, from 0 to 1. */
export function trackDelivery(progress: number) {
  const step = STEPS.findLastIndex((start) => progress >= start);
  const start = STEPS[step] ?? 0;
  const next = STEPS[step + 1];
  if (next === undefined) return { step, travelled: 1 };
  return { step, travelled: (step + (progress - start) / (next - start)) / (STEPS.length - 1) };
}
