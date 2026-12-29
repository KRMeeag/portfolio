import { z } from 'zod';
import { contentFile, picture, text } from './shared';

const percent = z.number().min(0).max(100);

export const resumeSchema = contentFile({
  pdf: z
    .string()
    .regex(/^\/resume\/[a-z0-9-]+\.pdf$/, 'must look like /resume/name.pdf')
    .describe('The file people download, in the public folder'),
  picture: picture.describe('The same page as a picture, shown on the site'),
  links: z
    .array(
      z.strictObject({
        label: text,
        url: z.url({ protocol: /^(https|mailto)$/, error: 'must start with https:// or mailto:' }),
        area: z
          .strictObject({ left: percent, top: percent, width: percent, height: percent })
          .describe('Where the link is on the page, in percent of its width and height'),
      }),
    )
    .describe('The links on the page, so they also work on the picture'),
});
