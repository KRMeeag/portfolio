import { z } from 'zod';
import { props, skillIcons } from '../options';
import { contentFile, text, theme } from './shared';

const skill = z.strictObject({ name: text, icon: z.enum(skillIcons) });

const group = z.strictObject({
  name: text,
  theme,
  props: z.array(z.enum(props)).length(3),
  skills: z.array(skill).min(1),
});

export const skillsSchema = contentFile({
  heading: text,
  intro: text,
  groups: z.array(group).min(1),
});
