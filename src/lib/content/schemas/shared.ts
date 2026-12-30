import { z } from 'zod';
import { contrast, readableContrast } from '../contrast';

export const text = z.string().min(1, 'cannot be empty');

export const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'must be a colour such as #F2B33D')
  .describe('A colour, written as # and six digits. For example #F2B33D');

export const url = z.url({ protocol: /^https$/, error: 'must be a full address, with https://' });

export const picturePath = z
  .string()
  .regex(/^\/images\/[a-z0-9/-]+\.(webp|png|jpg|svg)$/, 'must look like /images/folder/name.webp')
  .describe('A picture in the public folder. For example /images/awards/codex.webp');

export const picture = z.strictObject({
  src: picturePath,
  alt: text.describe('What the picture shows, for people who can’t see it'),
});

export const link = z.strictObject({ label: text, url });

export const fact = z.strictObject({ label: text, value: text });

export const step = z.strictObject({ name: text, text });

/** What search engines and link previews say about a page. */
export const seo = z.strictObject({
  title: text.max(60, 'is cut off in search results after 60 characters'),
  description: text.max(160, 'is cut off in search results after 160 characters'),
});

/** Where a picture is centred, from 0 to 1, and how far it is zoomed in. */
export const focus = z.strictObject({
  x: z.number().min(0).max(1).describe('0 is the left edge, 1 is the right edge'),
  y: z.number().min(0).max(1).describe('0 is the top, 1 is the bottom'),
  zoom: z.number().min(1).max(4).describe('1 shows the whole picture'),
});

export type Focus = z.output<typeof focus>;

/** Stops text that is too close to its background to read. */
export const readableOn =
  <Key extends string>(inks: Key[], background: string) =>
  (theme: Record<string, string>, context: z.core.$RefinementCtx) => {
    for (const ink of inks) {
      const [front, back] = [theme[ink], theme[background]];
      if (!front || !back) continue;
      const ratio = contrast(front, back);
      if (!(ratio < readableContrast)) continue;
      context.addIssue({
        code: 'custom',
        path: [ink],
        message: `is hard to read on "${background}": the contrast is ${ratio.toFixed(1)}, and it needs ${readableContrast}`,
      });
    }
  };

export const theme = z
  .strictObject({
    background: hexColor,
    ink: hexColor.describe('Text on the background'),
    soft: hexColor.describe('Less important text on the background'),
  })
  .superRefine(readableOn(['ink', 'soft'], 'background'));

export const plainTheme = z
  .strictObject({ background: hexColor, ink: hexColor })
  .superRefine(readableOn(['ink'], 'background'));

/** Every content file may point at its JSON Schema, so editors can suggest values. */
export const contentFile = <Shape extends z.core.$ZodShape>(shape: Shape) =>
  z.strictObject({ $schema: z.string().optional(), ...shape });
