import { z } from 'zod';
import { eyewear, outfits, props } from '../options';
import { contentFile, hexColor, readableOn, text } from './shared';

const trait = z.strictObject({
  line: text.describe('The sentence on the page'),
  label: text.describe('Read out for the button that shows this line'),
  seconds: z.number().min(2).max(20).describe('How long it stays before the next one'),
  theme: z
    .strictObject({ background: hexColor, ink: hexColor, soft: hexColor, shadow: hexColor })
    .superRefine(readableOn(['ink', 'soft'], 'background')),
  outfit: z.enum(outfits),
  eyewear: z.enum(eyewear),
  props: z.array(z.enum(props)).max(4).describe('Up to four things that float around the mini-me'),
});

export const heroSchema = contentFile({
  greeting: text,
  heading: text.describe('The whole introduction in one sentence, for search and screen readers'),
  traits: z.array(trait).min(1),
  links: z.strictObject({ contact: text, work: text }),
});
