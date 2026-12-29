import { z } from 'zod';
import { eyewear, outfits } from '../options';
import { contentFile, hexColor, picturePath, text } from './shared';

export const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be a folder name, such as second-vision');

/** The clothes of the mini-me, and a picture of it for browsers without 3D. */
export const look = {
  outfit: z.enum(outfits),
  eyewear: z.enum(eyewear),
  picture: picturePath.describe('Shown when 3D doesn’t work'),
};

export const miniMe = z.strictObject({ ...look, says: text });

export const box = {
  picture: picturePath.describe('The whole box, for browsers without 3D'),
  badge: picturePath.describe('Printed on the front of the box: a round picture'),
  color: hexColor,
  ink: hexColor.describe('The small print on the side'),
};

export const projectsSchema = contentFile({
  heading: text,
  intro: text,
  introOnPhone: text,
  order: z
    .array(slug)
    .min(1)
    .describe('The folders in src/content/projects, the most important first'),
  upcoming: z.strictObject({
    title: text,
    brief: text,
    background: hexColor,
    box: z.strictObject({ ...box, label: text.max(6).describe('Printed on the side') }),
    miniMe,
    link: text,
  }),
});
