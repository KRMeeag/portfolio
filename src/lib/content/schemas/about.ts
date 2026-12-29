import { z } from 'zod';
import { contentFile, fact, picturePath, text } from './shared';

export const aboutSchema = contentFile({
  heading: text,
  lead: text,
  text: text,
  facts: z.array(fact).min(1),
  figure: text.describe('What the 3D figure looks like, for people who can’t see it'),
  picture: picturePath.describe('Shown when 3D doesn’t work'),
});
