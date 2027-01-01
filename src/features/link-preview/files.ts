import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

/** The picture as part of the drawing, in the only format that the drawing tool can read. */
export async function embedPicture(src: string, width: number) {
  const file = await sharp(join(process.cwd(), 'public', src))
    .resize({ width })
    .png()
    .toBuffer();
  return `data:image/png;base64,${file.toString('base64')}`;
}

/** A colour of the site. The drawing tool cannot read the style sheet by itself. */
export async function readToken(name: string) {
  const tokens = await readFile(join(process.cwd(), 'src/styles/tokens.css'), 'utf8');
  const color = tokens.match(new RegExp(`--color-${name}: (#[0-9a-f]+);`))?.[1];
  if (!color) throw new Error(`There is no colour called ${name} in tokens.css.`);
  return color;
}

/** The two parts of the logo, and the frame that each one is drawn in. */
const logoParts = {
  mark: { x: 18, y: 14, width: 724, height: 688 },
  'one-line': { x: 1.02, y: -21.85, width: 214.64, height: 26.7 },
};

type LogoPart = keyof typeof logoParts;

async function readLogoPart(id: LogoPart) {
  const file = await readFile(join(process.cwd(), 'src/components/logo/logo.svg'), 'utf8');
  const shapes = file.match(new RegExp(`<g id="${id}">.*?</g>`, 's'))?.[0];
  if (!shapes) throw new Error(`There is no part called ${id} in logo.svg.`);
  return { shapes, frame: Object.values(logoParts[id]).join(' ') };
}

const embedDrawing = (viewBox: string, color: string, shapes: string) => {
  const drawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" color="${color}" fill="${color}">${shapes}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(drawing).toString('base64')}`;
};

/** The hair and glasses, or the lettering on one line, in one colour and as wide as asked. */
export async function embedLogoPart(id: LogoPart, color: string, width: number) {
  const { shapes, frame } = await readLogoPart(id);
  const height = Math.round((width * logoParts[id].height) / logoParts[id].width);
  return { src: embedDrawing(frame, color, shapes), width, height };
}

/** The header's drawing and lettering on one line, in one colour. */
export async function embedLogo(color: string) {
  const [mark, name] = await Promise.all([readLogoPart('mark'), readLogoPart('one-line')]);
  return embedDrawing(
    '0 0 262 40',
    color,
    `<svg x="0" y="0" width="42" height="40" viewBox="${mark.frame}">${mark.shapes}</svg>
    <svg x="50" y="8" width="212" height="26.4" viewBox="${name.frame}">${name.shapes}</svg>`,
  );
}

const readFont = (name: string) =>
  readFile(join(process.cwd(), 'src/features/link-preview/fonts', `bricolage-${name}.ttf`));

/** The drawing tool cannot read the site's own font file, so these are two fixed cuts of it. */
export const readFonts = async () => [
  { name: 'heading', data: await readFont('heading') },
  { name: 'text', data: await readFont('text') },
];
