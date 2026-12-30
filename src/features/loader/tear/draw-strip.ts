import { sampleEdge, type Tear } from './edges';

/** Room around the slot, for the part of the strip that bends up off the box. */
export const MARGIN = { wide: 130, narrow: 110 };

type Color = [red: number, green: number, blue: number];

const LID = '#fff8ec';
const PERFORATION = 'rgb(122 84 30 / 0.62)';
const UNDER_STRIP = '96 56 0';
const PAPER: { front: Color; back: Color; dark: Color } = {
  front: [255, 248, 236],
  back: [255, 255, 255],
  dark: [168, 146, 112],
};
const TAIL_SHADOW = { color: 'rgb(74 44 10 / 0.34)', blur: 16, x: 2, y: 11, paper: '#efe8da' };

/** How far the eye is from the box. The strip gets larger as it comes closer. */
const EYE = 1500;
const STEP = 3;
/** Above this speed the strip glides instead of giving way one perforation at a time. */
const GLIDE_SPEED = 260;
const SHAPES = {
  wide: { start: 28, bend: 32, corner: 16, lift: 0.2, curl: 0.95, curlLength: 54 },
  narrow: { start: 20, bend: 24, corner: 12, lift: 0.34, curl: 0.75, curlLength: 34 },
};

/** `limp`: nobody pulls it any more. `still`: drawn once, for reduced motion. */
export type Mood = 'pulled' | 'limp' | 'still';

type Strip = {
  tear: Tear;
  size: keyof typeof SHAPES;
  /** The canvas in the loader's unit, and how many pixels one unit is. */
  width: number;
  scale: number;
  /** How far it is torn, and how fast it goes. */
  torn: number;
  speed: number;
  time: number;
  mood: Mood;
};

/** One thin slice of the loose tail. `lean` is its angle: 0 lies flat, a half turn is folded over. */
type Slice = { x: number; top: number; bottom: number; lean: number };

const mix = (dark: Color, light: Color, share: number) =>
  `rgb(${dark.map((value, index) => Math.round(value + ((light[index] ?? value) - value) * share)).join(' ')})`;

const sampled = new WeakMap<Tear, ReturnType<typeof sampleTear>>();

function sampleTear({ top, bottom, width }: Tear) {
  const lookUp = (samples: Float32Array) => (x: number) =>
    x < 0 ? 0 : (samples[Math.round(x) % width] ?? 0);
  return {
    top: lookUp(sampleEdge(top, width, 'lid')),
    topCore: lookUp(sampleEdge(top, width, 'core')),
    bottom: lookUp(sampleEdge(bottom, width, 'lid')),
    bottomCore: lookUp(sampleEdge(bottom, width, 'core')),
  };
}

function edgesOf(tear: Tear) {
  const edges = sampled.get(tear) ?? sampleTear(tear);
  sampled.set(tear, edges);
  return edges;
}

/** At a crawl the paper gives way one perforation at a time. */
function inJerks(torn: number, speed: number, tooth: number) {
  const steps = torn / tooth;
  const part = steps - Math.floor(steps);
  const eased = part ** 3 * (part * (part * 6 - 15) + 10);
  const strength = Math.max(0, 1 - speed / GLIDE_SPEED) * 0.8;
  return tooth * (steps + (eased - part) * strength);
}

/** The part that is still in place, flush with the lid, with its perforation. */
function drawIntact(
  context: CanvasRenderingContext2D,
  {
    torn,
    width,
    slot,
    tooth,
    margin,
  }: Record<'torn' | 'width' | 'slot' | 'tooth' | 'margin', number>,
) {
  context.fillStyle = LID;
  context.fillRect(Math.floor(torn) - 1, margin - 14, width - torn + 2, slot + 28);
  context.strokeStyle = PERFORATION;
  context.lineWidth = 1.5;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  for (let x = Math.ceil((torn + 3) / tooth) * tooth; x < width; x += tooth) {
    for (const [line, inward] of [
      [margin, 4.2],
      [margin + slot, -4.2],
    ] as const) {
      context.moveTo(x, line);
      context.lineTo(x + tooth * 0.46, line);
      context.lineTo(x + tooth * 0.62, line + inward);
    }
  }
  context.stroke();
}

/** What is inside the box darkens where the strip lifts off it. */
function drawShade(context: CanvasRenderingContext2D, strip: Strip, torn: number, margin: number) {
  const reach = 80;
  const from = Math.max(0, torn - reach);
  const to = Math.min(strip.width, torn);
  if (to <= from) return;
  const { slot } = strip.tear;
  const edges = edgesOf(strip.tear);
  const shade = context.createLinearGradient(torn - reach, 0, torn, 0);
  shade.addColorStop(0, `rgb(${UNDER_STRIP} / 0)`);
  shade.addColorStop(1, `rgb(${UNDER_STRIP} / 0.34)`);
  context.fillStyle = shade;
  context.beginPath();
  for (let x = from; x <= to; x += STEP) context.lineTo(x, margin + edges.topCore(x));
  for (let x = to; x >= from; x -= STEP) context.lineTo(x, margin + slot - edges.bottomCore(x));
  context.closePath();
  context.fill();
}

/**
 * The loose tail: a strip of paper that bends up off the box and is pulled away to the right.
 * Each slice has a height above the box, which brings it closer to the eye and lifts it on the screen.
 */
function shapeTail(strip: Strip, torn: number, margin: number) {
  const { mood, size, time, width, tear } = strip;
  const { start, bend, corner, lift, curl, curlLength } = SHAPES[size];
  const edges = edgesOf(tear);
  const middle = margin + tear.slot / 2;
  const isLimp = mood === 'limp';
  const length = mood === 'still' ? Math.min(torn + start, bend * 5) : torn + start;
  const end = isLimp ? 0.1 : 0.34;
  const rest = isLimp ? 0.02 : 0.07;
  const fold = Math.PI - end;

  const slices: Slice[] = [];
  let x = torn;
  let height = 0;
  for (let along = 0; along <= length; along += STEP) {
    const turn = along / bend;
    let lean = Math.PI - turn;
    if (turn >= fold) {
      const past = along - fold * bend;
      const flutter =
        mood === 'pulled' ? Math.sin(past / 62 - time * 7) * 0.11 * Math.min(1, past / 160) : 0;
      const curlUp = curl * Math.exp((along - length) / curlLength) * Math.min(1, past / 60);
      lean = rest + (end - rest) * Math.exp(-past / 170) + flutter + curlUp;
    }
    const nearer = EYE / (EYE - height);
    const left = length - along;
    const rounding =
      left < corner ? corner - Math.sqrt(Math.max(0, corner ** 2 - (corner - left) ** 2)) : 0;
    const source = torn - along;
    const screenX = width / 2 + (x - width / 2) * nearer;
    const toScreen = (y: number) => middle + (y - middle) * nearer - height * lift;
    slices.push({
      x: screenX,
      top: toScreen(margin + edges.top(source) + rounding),
      bottom: toScreen(margin + tear.slot - edges.bottom(source) - rounding),
      lean,
    });
    if (screenX > width + 30 && turn > fold) break;
    x += Math.cos(lean) * STEP;
    height += Math.sin(lean) * STEP;
  }
  return slices;
}

/** Lit from above and in front, a little from the right, so the fold is darker on its left. */
function drawSlices(context: CanvasRenderingContext2D, slices: Slice[]) {
  slices.forEach((slice, index) => {
    const before = slices[index - 1];
    if (!before) return;
    const isBack = slice.lean < Math.PI / 2;
    const facing = Math.cos(slice.lean) * (isBack ? 0.95 : -0.95);
    const light = Math.min(1, Math.max(0, facing - 0.3 * Math.sin(slice.lean) + 0.1));
    const overlap = slice.x >= before.x ? 0.7 : -0.7;
    context.fillStyle = mix(PAPER.dark, isBack ? PAPER.back : PAPER.front, light);
    context.beginPath();
    context.moveTo(before.x, before.top);
    context.lineTo(slice.x + overlap, slice.top);
    context.lineTo(slice.x + overlap, slice.bottom);
    context.lineTo(before.x, before.bottom);
    context.closePath();
    context.fill();
  });
}

function drawTailShadow(context: CanvasRenderingContext2D, slices: Slice[], scale: number) {
  if (slices.length < 2) return;
  context.save();
  context.shadowColor = TAIL_SHADOW.color;
  context.shadowBlur = TAIL_SHADOW.blur * scale;
  context.shadowOffsetX = TAIL_SHADOW.x * scale;
  context.shadowOffsetY = TAIL_SHADOW.y * scale;
  context.fillStyle = TAIL_SHADOW.paper;
  context.beginPath();
  for (const { x, top } of slices) context.lineTo(x, top);
  for (const { x, bottom } of slices.toReversed()) context.lineTo(x, bottom);
  context.closePath();
  context.fill();
  context.restore();
}

/** Draws the strip that comes off the lid, torn up to a point. */
export function drawStrip(context: CanvasRenderingContext2D, strip: Strip) {
  const { width, scale, tear, mood, speed, size } = strip;
  const margin = MARGIN[size];
  const { slot, tooth } = tear;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.clearRect(0, 0, width, slot + margin * 2);

  const torn = mood === 'still' ? strip.torn : inJerks(strip.torn, speed, tooth);
  if (torn > width + 90) return;
  if (torn < width) drawIntact(context, { torn, width, slot, tooth, margin });
  drawShade(context, strip, torn, margin);

  const tail = shapeTail(strip, torn, margin);
  if (tail.length < 3) return;
  const foldAt = tail.findIndex(({ lean }) => lean < Math.PI / 2);
  const fold = foldAt < 0 ? tail.length : foldAt;
  const folded = tail.slice(Math.max(0, fold - 1));
  drawSlices(context, tail.slice(0, fold));
  drawTailShadow(context, folded, scale);
  drawSlices(context, folded);
}
