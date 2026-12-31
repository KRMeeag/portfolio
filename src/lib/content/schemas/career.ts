import { z } from 'zod';
import { contentFile, hexColor, readableOn, text } from './shared';

const when = text.describe('For example "Sep 2026 – now"');

const role = z.strictObject({
  title: text,
  organization: text,
  when,
  note: text,
  block: z
    .strictObject({
      name: text.max(9).describe('Short: it is printed on the block'),
      year: z.string().regex(/^\d{4}$/, 'must be a year, such as 2026'),
      color: hexColor,
      ink: hexColor,
    })
    .superRefine(readableOn(['ink'], 'color')),
});

export const careerSchema = contentFile({
  background: hexColor,
  heading: text,
  intro: text,
  next: z.strictObject({ title: text, organization: text, when: text, note: text, link: text }),
  roles: z.array(role).min(1).describe('Newest first'),
});
