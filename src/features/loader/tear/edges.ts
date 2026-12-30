/**
 * The two torn edges of the parcel's lid. The lid and the strip that comes off it use the same
 * shapes, so they fit together. Sizes are in the loader's own unit (see loader.module.css).
 */

/** How far the edge drawings reach into the lid, and into the slot. */
export const REACH = { lid: 14, slot: 36 };

/** `lid`: how much paper stays past the perforation. `core`: the white inside of the paper. */
export type EdgePoint = { x: number; lid: number; core: number };

/** A place where the paper didn't tear along the line. A negative height is a bite out of the lid. */
type Snag = { at: number; reach: number; height: number };

type TearOptions = { tooth: number; slot: number; width: number; top: Snag[]; bottom: Snag[] };

const NIB = [
  { at: 0, from: 0, to: 0, isTorn: false },
  { at: 0.46, from: 0, to: 0, isTorn: false },
  { at: 0.62, from: 3.4, to: 4.8, isTorn: true },
  { at: 0.74, from: 4.5, to: 8, isTorn: true },
  { at: 0.87, from: 1, to: 5, isTorn: true },
];
const SNAG_STEEPNESS = 3.2;

/** Random numbers that are the same every time, so the edges never change shape. */
function createRandom(seed: number) {
  let state = seed;
  return (from: number, to: number) => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return from + (state / 4_294_967_296) * (to - from);
  };
}

/** How high a snag is at one spot: flat in the middle, steep at its sides. */
function snagAt(snags: Snag[], x: number) {
  for (const { at, reach, height } of snags) {
    const distance = Math.abs(x - at) / reach;
    if (distance < 1) return height * Math.min(1, (1 - distance) * SNAG_STEEPNESS);
  }
  return 0;
}

function createEdge(seed: number, { tooth, width }: TearOptions, snags: Snag[]) {
  const random = createRandom(seed);
  const points: EdgePoint[] = [];
  for (let start = 0; start < width; start += tooth) {
    for (const { at, from, to, isTorn } of NIB) {
      const x = start + at * tooth + (isTorn ? random(-0.7, 0.7) : 0);
      const snag = snagAt(snags, x);
      let lid = random(from, to);
      if (snag > 0) lid = Math.max(lid, snag * random(0.78, 1.08));
      if (snag < 0) lid = snag * random(0.6, 1.05);
      const core = lid + (isTorn || snag ? random(1.4, 3) * (snag ? 2.4 : 0.8) : 0.5);
      points.push({
        x,
        lid: Math.max(2 - REACH.lid, lid),
        core: Math.min(REACH.slot - 2, core),
      });
    }
  }
  return points;
}

const createTear = (options: TearOptions) => ({
  tooth: options.tooth,
  slot: options.slot,
  /** The edges repeat after this. */
  width: options.width,
  top: createEdge(21, options, options.top),
  bottom: createEdge(34, options, options.bottom),
});

export type Tear = ReturnType<typeof createTear>;

/** The edges for wide and for narrow screens. */
export const tears = {
  wide: createTear({
    tooth: 24,
    slot: 64,
    width: 1440,
    top: [
      { at: 322, reach: 40, height: 11 },
      { at: 836, reach: 34, height: -7 },
    ],
    bottom: [
      { at: 792, reach: 74, height: 25 },
      { at: 1128, reach: 26, height: -8 },
    ],
  }),
  narrow: createTear({
    tooth: 20,
    slot: 50,
    width: 400,
    top: [
      { at: 92, reach: 24, height: 9 },
      { at: 236, reach: 20, height: -5 },
    ],
    bottom: [
      { at: 214, reach: 42, height: 19 },
      { at: 322, reach: 18, height: -6 },
    ],
  }),
};

/** The paper of the lid along one edge, as the shape of an SVG path. */
export function edgeShape(points: EdgePoint[], width: number, side: 'top' | 'bottom') {
  const height = REACH.lid + REACH.slot;
  const [flat, line, down] = side === 'top' ? [0, REACH.lid, 1] : [height, REACH.slot, -1];
  const outline = (layer: 'lid' | 'core') => {
    const torn = points.map(
      ({ x, ...at }) => `L${x.toFixed(1)} ${(line + down * at[layer]).toFixed(1)}`,
    );
    return `M0 ${flat}V${line}${torn.join('')}L${width} ${line}V${flat}Z`;
  };
  return { lid: outline('lid'), core: outline('core') };
}

/** One edge as a height for every step of 1, to look up while drawing. */
export function sampleEdge(points: EdgePoint[], width: number, layer: 'lid' | 'core') {
  const samples = new Float32Array(width);
  const first = points[0];
  if (!first) return samples;
  const around = [...points, { ...first, x: first.x + width }];
  let next = 1;
  for (let x = 0; x < width; x += 1) {
    while (next < around.length - 1 && (around[next]?.x ?? 0) < x) next += 1;
    const [a, b] = [around[next - 1], around[next]];
    if (!a || !b) continue;
    const share = Math.min(1, Math.max(0, (x - a.x) / (b.x - a.x || 1)));
    samples[x] = a[layer] + (b[layer] - a[layer]) * share;
  }
  return samples;
}
