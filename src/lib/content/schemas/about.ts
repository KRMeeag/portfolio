import { z } from 'zod';
import { look } from './projects';
import { contentFile, fact, hexColor, text } from './shared';

export const aboutSchema = contentFile({
  background: hexColor.describe('The board behind the card'),
  heading: text,
  lead: text,
  text: text,
  facts: z.array(fact).min(1),
  miniMe: z.strictObject({
    background: hexColor.describe('Behind the mini-me'),
    ...look,
    description: text.describe('What it looks like, for people who can’t see it'),
  }),
});
