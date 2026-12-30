import { z } from 'zod';
import { boxBadges, boxObjects } from '../options';
import { miniMe } from './projects';
import {
  contentFile,
  focus,
  hexColor,
  link,
  picture,
  picturePath,
  readableOn,
  step,
  text,
} from './shared';

const pictureName = text.describe('A name from "pictures" in this file');
const shown = { picture: pictureName, focus };
const beat = z.strictObject({ text, ...shown });

export const projectDetailsSchema = contentFile({
  title: text,
  brief: text.describe('Under the box in Explore'),
  theme: z
    .strictObject({
      color: hexColor.describe('The project’s own colour'),
      ink: hexColor.describe('Text on that colour'),
      background: hexColor.describe('Behind the shelf and the case study cover'),
      tint: hexColor.describe('A very light version'),
    })
    .superRefine(readableOn(['ink'], 'color')),
  box: z.strictObject({
    picture: picturePath,
    badge: z.enum(boxBadges),
    badgeColor: hexColor.optional(),
    object: z.enum(boxObjects),
    color: hexColor,
    ink: hexColor,
  }),
  miniMe,
  links: z.array(link).min(1).describe('Where the code is'),
  pictures: z.record(text, picture),
  skim: z.strictObject({
    line: text,
    picture: pictureName,
    pictureBackground: hexColor,
    role: text,
    result: text,
    tools: z.array(text).min(1),
    did: z.array(text).min(1),
    steps: z.array(step).min(1),
  }),
  showAndTell: z.strictObject({
    what: beat,
    contribution: beat,
    how: z.strictObject({ steps: z.array(step).min(1), ...shown }),
    result: beat,
    teaser: text.describe('What the full case study answers'),
  }),
}).superRefine((project, context) => {
  const { what, contribution, how, result } = project.showAndTell;
  const used = {
    'skim.picture': project.skim.picture,
    'showAndTell.what.picture': what.picture,
    'showAndTell.contribution.picture': contribution.picture,
    'showAndTell.how.picture': how.picture,
    'showAndTell.result.picture': result.picture,
  };
  for (const [path, name] of Object.entries(used)) {
    if (project.pictures[name]) continue;
    context.addIssue({
      code: 'custom',
      path: path.split('.'),
      message: `"${name}" is not in "pictures"`,
    });
  }
});
