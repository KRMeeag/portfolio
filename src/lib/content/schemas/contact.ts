import { z } from 'zod';
import { contentFile, picturePath, text, url } from './shared';

export const contactSchema = contentFile({
  heading: text,
  text: text,
  emailLabel: text,
  email: z.email(),
  links: z
    .array(
      z.strictObject({
        id: z.enum(['linkedin', 'github']),
        label: text,
        url,
        handle: text.describe('The short address people see'),
      }),
    )
    .min(1),
  figure: text.describe('What the 3D figure looks like, for people who can’t see it'),
  picture: picturePath.describe('Shown when 3D doesn’t work'),
});
