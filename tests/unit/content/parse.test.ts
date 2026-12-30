import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { contrast } from '@/lib/content/contrast';
import { parseContent } from '@/lib/content/parse';
import { hexColor, theme } from '@/lib/content/schemas/shared';

describe('parseContent', () => {
  it('names the file and the entry of every mistake', () => {
    const schema = z.strictObject({ traits: z.array(z.strictObject({ color: hexColor })) });
    const content = { traits: [{ color: '#F2B33D' }, { color: 'yellow' }], extra: true };
    expect(() => parseContent('hero.json', schema, content)).toThrowErrorMatchingInlineSnapshot(`
      [Error: There is a mistake in src/content/hero.json
        traits[1].color: must be a colour such as #F2B33D
        the file: Unrecognized key: "extra"]
    `);
  });

  it('refuses text that is hard to read', () => {
    const pale = { background: '#FFFFFF', ink: '#1B1A17', soft: '#CCCCCC' };
    expect(() => parseContent('skills.json', theme, pale)).toThrow(/soft: is hard to read/);
  });
});

describe('contrast', () => {
  it('matches the WCAG examples', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21);
    expect(contrast('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
  });
});
