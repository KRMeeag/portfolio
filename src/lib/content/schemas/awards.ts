import { z } from 'zod';
import { awardModels } from '../options';
import { contentFile, hexColor, picture, picturePath, plainTheme, text } from './shared';

const model = z.strictObject({
  kind: z.enum(awardModels),
  label: text.max(9).optional().describe('Printed on a medal or a rosette'),
  color: hexColor.optional().describe('Of a rosette'),
  ink: hexColor.optional().describe('Of the words printed on it'),
  picture: picturePath.describe('Shown when 3D doesn’t work'),
});

const story = z.strictObject({
  lead: text,
  pictures: z.array(picture).min(1).max(2),
  note: text.optional().describe('A short line under the pictures'),
  parts: z.array(z.strictObject({ heading: text, text })).min(1),
  project: text.optional().describe('The folder name of a project whose case study tells more'),
});

export const awardsSchema = contentFile({
  theme: plainTheme,
  heading: text,
  intro: text,
  awards: z
    .array(
      z.strictObject({ title: text, event: text, when: text, model, theme: plainTheme, story }),
    )
    .min(1)
    .describe('The most important first'),
});
