const LENGTH = 0.15;
const DOUBLE_BLINK_CHANCE = 0.2;
const DOUBLE_BLINK_AFTER = 0.22;

/** Blinks every few seconds, and sometimes twice. Returns how open the eyes are, 0 to 1. */
export function createBlink() {
  let nextAt = 1.5;
  return (now: number) => {
    const age = (now - nextAt) / LENGTH;
    if (age < 0) return 1;
    if (age < 1) return 1 - 0.92 * Math.sin(Math.PI * age);
    const again = Math.random() < DOUBLE_BLINK_CHANCE;
    nextAt = now + (again ? DOUBLE_BLINK_AFTER : 2.2 + Math.random() * 3.2);
    return 1;
  };
}
