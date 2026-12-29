const GAP = 0.12;

let freeAt = 0;

/** Awards that come into view together arrive one after another. Returns the seconds to wait. */
export function takeTurn(now = performance.now() / 1000) {
  const startsAt = Math.max(now, freeAt);
  freeAt = startsAt + GAP;
  return startsAt - now;
}
