export type Box = { width: number; height: number };

/** Below this width the picture may be wider than the screen, and slides sideways. */
const phone = 700;
const margin = 16;
const phoneHeight = 0.6;
const roomAbove = 80;
const roomBeside = 176;
const largest = 1.1;

/** How large a picture opens: all of it on a wide screen, tall enough to read on a phone. */
export function fit(picture: Box, screen: Box): Box {
  const ratio = picture.width / picture.height;
  let height =
    screen.width < phone
      ? Math.min(screen.height * phoneHeight, picture.height)
      : Math.min(
          screen.height - roomAbove,
          (screen.width - roomBeside) / ratio,
          picture.height * largest,
        );
  if (screen.width < phone) height = Math.max(height, (screen.width - margin * 2) / ratio);
  return { width: Math.round(height * ratio), height: Math.round(height) };
}

const percent = (part: number, whole: number) => `${(Math.max(0, part / whole) * 100).toFixed(2)}%`;

/** The move and the crop that put the large picture exactly over the small one. */
export function overThumbnail(thumbnail: Element, large: Element): Keyframe {
  const frame = thumbnail.getBoundingClientRect();
  const picture = (thumbnail.querySelector('img') ?? thumbnail).getBoundingClientRect();
  const target = large.getBoundingClientRect();
  const scale = picture.width / target.width;
  const crop = [
    percent(frame.top - picture.top, picture.height),
    percent(picture.right - frame.right, picture.width),
    percent(picture.bottom - frame.bottom, picture.height),
    percent(frame.left - picture.left, picture.width),
  ].join(' ');
  return {
    transform: `translate(${picture.left - target.left}px, ${picture.top - target.top}px) scale(${scale})`,
    clipPath: `inset(${crop} round ${14 / scale}px)`,
  };
}
