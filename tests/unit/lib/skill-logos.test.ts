import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { skillIcons } from '@/lib/content/options';
import { skillLogos } from '@/lib/skill-logos';

it('has a drawing for every skill that content files can choose', () => {
  const file = readFileSync(`public${skillLogos}`, 'utf8');
  const drawings = [...file.matchAll(/<symbol[^>]* id="([^"]+)"/g)].map(([, id]) => id);
  expect(drawings.sort()).toEqual([...skillIcons].sort());
});
