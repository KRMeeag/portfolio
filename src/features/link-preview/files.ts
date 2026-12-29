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

/** The header's drawing and lettering on one line, in one colour. */
export async function embedLogo(color: string) {
  const file = await readFile(join(process.cwd(), 'src/components/logo/logo.svg'), 'utf8');
  const parts = file.slice(file.indexOf('>') + 1, file.lastIndexOf('</svg>'));
  const [mark, oneLine] = ['mark', 'one-line'].map(
    (id) => parts.match(new RegExp(`<g id="${id}">.*?</g>`, 's'))?.[0] ?? '',
  );
  const drawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 262 40" color="${color}" fill="${color}">
    <svg x="0" y="0" width="42" height="40" viewBox="18 14 724 688">${mark}</svg>
    <svg x="50" y="8" width="212" height="26.4" viewBox="1.02 -21.85 214.64 26.7">${oneLine}</svg>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(drawing).toString('base64')}`;
}

const readFont = (name: string) =>
  readFile(join(process.cwd(), 'src/features/link-preview/fonts', `bricolage-${name}.ttf`));

/** The drawing tool cannot read the site's own font file, so these are two fixed cuts of it. */
export const readFonts = async () => [
  { name: 'heading', data: await readFont('heading') },
  { name: 'text', data: await readFont('text') },
];
