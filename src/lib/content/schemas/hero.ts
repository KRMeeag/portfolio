import { z } from 'zod';
import { eyewear, outfits, props } from '../options';
import { contentFile, hexColor, picturePath, readableOn, text } from './shared';

const trait = z.strictObject({
  line: text.describe('The sentence on the page'),
  label: text.describe('Read out for the button that shows this line'),
  seconds: z.number().min(2).max(20).describe('How long it stays before the next one'),
  theme: z
    .strictObject({ background: hexColor, ink: hexColor, soft: hexColor, shadow: hexColor })
    .superRefine(readableOn(['ink', 'soft'], 'background')),
  says: text
    .max(12)
    .optional()
    .describe('What the mini-me says while it waves. Leave out for no wave'),
  outfit: z.enum(outfits),
  eyewear: z.enum(eyewear),
  props: z.array(z.enum(props)).max(4).describe('Up to four things that float around the mini-me'),
});

const screens = z.strictObject({
  terminal: z
    .array(z.string().max(24))
    .min(1)
    .max(6)
    .describe('The small program the old terminal types, line by line'),
  laptop: z.strictObject({
    timer: text.max(14).describe('Above the countdown'),
    status: text.max(28).describe('At the bottom of the screen'),
  }),
});

export const heroSchema = contentFile({
  greeting: text,
  heading: text.describe('The whole introduction in one sentence, for search and screen readers'),
  traits: z.array(trait).min(1),
  screens: screens.describe('Words on the screens of the toys around the mini-me'),
  controls: z.strictObject({
    show: text.includes('{label}').describe('Read out for the buttons that jump to a line'),
    pause: text,
    play: text,
  }),
  links: z.strictObject({ contact: text, work: text }),
  picture: picturePath.describe('The mini-me, for browsers that can’t draw 3D'),
});
