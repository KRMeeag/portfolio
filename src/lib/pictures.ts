import 'server-only';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { imageSize } from 'image-size';

/** Reads the real size of a picture, so replacing the file is all it takes to change it. */
export function getPicture(src: string) {
  const { width, height } = imageSize(readFileSync(join(process.cwd(), 'public', src)));
  return { src, width, height };
}

export type Picture = ReturnType<typeof getPicture>;
