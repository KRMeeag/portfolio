import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(process.cwd(), 'src/content');

/** Every content file with its parsed JSON. */
export const contentFiles = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.json') && !file.startsWith('schemas'))
  .map((file) => ({
    file: relative('.', file),
    json: JSON.parse(readFileSync(join(root, file), 'utf8')) as { $schema?: string },
  }));

/** Every text in a content file, with its address. */
export function texts(value: unknown, address = ''): [address: string, text: string][] {
  if (typeof value === 'string') return [[address, value]];
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, child]) => texts(child, `${address}/${key}`));
}
