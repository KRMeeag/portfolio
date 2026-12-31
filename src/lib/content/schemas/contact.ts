import { z } from 'zod';
import { contactLinks } from '../options';
import { look } from './projects';
import { contentFile, hexColor, plainTheme, text, url } from './shared';

export const contactSchema = contentFile({
  theme: plainTheme,
  heading: text,
  text: text,
  emailLabel: text,
  email: z.email(),
  links: z
    .array(
      z.strictObject({
        id: z.enum(contactLinks),
        label: text,
        url,
        handle: text.describe('The short address people see'),
        color: hexColor.describe('Of its coin beside the mini-me'),
      }),
    )
    .min(1),
  miniMe: z.strictObject({
    ...look,
    says: text.describe('Short: it is in a speech bubble'),
    description: text.describe('What it looks like, for people who can’t see it'),
  }),
});
