import { z } from 'zod';
import { contentFile, text } from './shared';

export const siteSchema = contentFile({
  name: text,
  fullName: text,
  jobTitle: text,
  headline: text,
  availability: text,
  location: z.strictObject({ region: text, country: text }),
  employer: text,
  school: text,
});
