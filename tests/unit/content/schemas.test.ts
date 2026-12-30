import { basename } from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { schemas } from '@/lib/content/schemas';
import { contentFiles } from './files';

describe('JSON Schemas for editors', () => {
  it.each(Object.entries(schemas))('%s is up to date', async (name, schema) => {
    const json = z.toJSONSchema(schema, { io: 'input', reused: 'ref' });
    await expect(`${JSON.stringify(json, null, 2)}\n`).toMatchFileSnapshot(
      `../../../src/content/schemas/${name}.schema.json`,
    );
  });

  it.each(contentFiles)('$file points at its schema', ({ json }) => {
    expect(Object.keys(schemas)).toContain(basename(json.$schema ?? '', '.schema.json'));
  });
});
