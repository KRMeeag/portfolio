import { z } from 'zod';
import { caseStudySections } from '../options';
import { contentFile, fact, focus, text } from './shared';

const pictureName = text.describe('A name from "pictures" in details.json');
const caption = {
  caption: text.optional(),
  captionShowsKey: z.boolean().optional().describe('Explains the colour of the marked parts'),
};

const cell = z.union([
  text,
  z.strictObject({ text, tone: z.enum(['good', 'new', 'bad']) }),
  z.null().describe('An empty cell, drawn as a gap'),
]);

const table = z
  .strictObject({
    type: z.literal('table'),
    columns: z.array(text).min(2),
    rows: z.array(z.array(cell)).min(1),
    ...caption,
  })
  .superRefine((value, context) => {
    value.rows.forEach((row, index) => {
      if (row.length === value.columns.length) return;
      context.addIssue({
        code: 'custom',
        path: ['rows', index],
        message: `has ${row.length} cells, but there are ${value.columns.length} columns`,
      });
    });
  });

const diagram = z.strictObject({
  type: z.literal('diagram'),
  description: text.describe('The whole diagram in words, for people who can’t see it'),
  steps: z
    .array(
      z.strictObject({
        name: text,
        tool: text,
        items: z.array(z.strictObject({ text, mine: z.boolean().optional() })).optional(),
      }),
    )
    .min(2),
  bothWays: z.boolean().optional().describe('The arrows point both ways'),
  ...caption,
});

const ownership = z.strictObject({
  type: z.literal('ownership'),
  parts: z.array(z.strictObject({ part: text, who: text, mine: z.boolean().optional() })).min(1),
  ...caption,
});

const facts = z.strictObject({
  type: z.literal('facts'),
  facts: z.array(fact).min(1),
  ...caption,
});

/** A timeline of pages that open at different moments and then follow the same clock. */
const clock = z.strictObject({
  type: z.literal('clock'),
  description: text,
  pages: z
    .array(z.strictObject({ label: text, opensAt: z.number().min(0).max(60) }))
    .min(1)
    .describe('opensAt is in seconds'),
  ticks: z.array(text).min(2),
  ...caption,
});

const shownPicture = z.strictObject({
  type: z.literal('picture'),
  picture: pictureName,
  focus,
  phoneFocus: focus.describe('A closer part, because a phone has less room'),
  ...caption,
});

export const evidence = z.discriminatedUnion('type', [
  shownPicture,
  table,
  diagram,
  ownership,
  facts,
  clock,
]);

export type Evidence = z.output<typeof evidence>;

const paragraphs = z.array(text);
const note = z.strictObject({ heading: text, text: paragraphs.min(1) });

const opening = z.strictObject({
  lead: text,
  text: paragraphs,
  evidence: evidence.optional(),
  notes: z.array(note).optional().describe('Short explanations, usually a why'),
});

const more = z.strictObject({
  heading: text,
  text: paragraphs,
  evidence: evidence.optional(),
  notes: z.array(note).optional(),
});

const section = z.tuple([opening], more).describe('The first part opens the section');

export const caseStudySchema = contentFile({
  cover: pictureName,
  lead: text,
  role: text,
  when: text,
  builtWith: z.array(text).min(1),
  sections: z.strictObject(
    Object.fromEntries(caseStudySections.map((name) => [name, section])) as Record<
      (typeof caseStudySections)[number],
      typeof section
    >,
  ),
});
