import { z } from 'zod';
import { outfits } from '../options';
import { contentFile, hexColor, picturePath, text } from './shared';

export const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be a folder name, such as second-vision');

export const miniMe = z.strictObject({
  outfit: z.enum(outfits),
  picture: picturePath.describe('Shown when 3D doesn’t work'),
  says: text,
});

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
    box: z.strictObject({
      picture: picturePath,
      color: hexColor,
      ink: hexColor,
      badgeColor: hexColor,
    }),
    miniMe,
    link: text,
  }),
});
