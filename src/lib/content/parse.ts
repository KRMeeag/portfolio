import type { z } from 'zod';

function describePath(path: PropertyKey[]) {
  return path.reduce<string>(
    (address, key) =>
      typeof key === 'number'
        ? `${address}[${key}]`
        : address
          ? `${address}.${String(key)}`
          : String(key),
    '',
  );
}

/** Checks one content file. A mistake stops the build and says where it is. */
export function parseContent<Schema extends z.ZodType>(
  file: string,
  schema: Schema,
  content: unknown,
): z.output<Schema> {
  const result = schema.safeParse(content);
  if (result.success) return result.data;
  const mistakes = result.error.issues.map(
    ({ path, message }) => `  ${describePath(path) || 'the file'}: ${message}`,
  );
  throw new Error([`There is a mistake in src/content/${file}`, ...mistakes].join('\n'));
}
