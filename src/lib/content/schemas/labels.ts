import { z } from 'zod';
import { awardModels, caseStudySections } from '../options';
import { contentFile, hexColor, picturePath, seo, text } from './shared';

const heading = z.strictObject({ heading: text });

export const skimSchema = contentFile({
  seo: seo.extend({ picture: picturePath.describe('The mini-me in the link preview') }),
  projects: z.strictObject({
    heading: text,
    role: text,
    result: text,
    tools: text,
    open: text,
    close: text,
    did: text,
    steps: text,
    caseStudy: text,
  }),
  career: heading,
  skills: heading,
  awards: z.strictObject({
    heading: text,
    shown: z.int().min(1).describe('How many awards Skim lists'),
    more: text,
    resume: text,
  }),
  download: text,
});

const position = text.includes('{current}').includes('{total}');

export const exploreSchema = contentFile({
  seo,
  shelf: z.strictObject({
    previous: text,
    next: text,
    show: text.includes('{title}').describe('Read out for the dots under the shelf'),
    open: text,
    about: text.includes('{title}').describe('Read out after "open"'),
    number: position.describe('Printed on the side of each box'),
    miniMe: text.describe('What the mini-me looks like, for people who can’t see it'),
  }),
  showAndTell: z.strictObject({
    beats: z.strictObject({ label: text, what: text, contribution: text, how: text, result: text }),
    next: text,
    nextProject: text,
    previousProject: text,
    caseStudy: text,
    caseStudyShort: text.describe('On the smallest phones'),
    code: text,
    position: z
      .strictObject({ long: position, medium: position, short: position })
      .describe('Which project this is, for a wide screen, a small one and a phone'),
    miniMe: text.describe('What the mini-me is doing, for people who can’t see it'),
    close: text,
  }),
  skills: z.strictObject({
    groups: text,
    scene: text
      .includes('{group}')
      .includes('{skill}')
      .describe('What the 3D shows, for people who can’t see it'),
  }),
  career: z.strictObject({
    tower: text.includes('{blocks}').describe('What the 3D shows, for people who can’t see it'),
  }),
  awards: z.strictObject({
    open: text,
    story: text,
    previous: text,
    previousStory: text.describe('Read out in place of "previous"'),
    next: text,
    nextStory: text.describe('Read out in place of "next"'),
    position,
    turn: text,
    model: text.includes('{model}').describe('What the 3D shows, for people who can’t see it'),
    models: z.record(z.enum(awardModels), text),
    caseStudy: text.includes('{title}'),
    close: text,
  }),
  contact: z.strictObject({
    emailAddress: text.describe('Read out after "Copy"'),
    emailCopied: text,
  }),
});

export const caseStudiesSchema = contentFile({
  back: text,
  facts: z.strictObject({ role: text, when: text, builtWith: text }),
  sectionsLabel: text,
  sections: z.record(z.enum(caseStudySections), text),
  progress: text.includes('{current}').includes('{total}'),
  links: text,
  next: text,
  contact: text,
});

export const loaderSchema = contentFile({
  loading: text,
  hurry: text,
  slow: text,
  skim: text,
  picture: picturePath.describe('The mini-me that comes up when the connection is slow'),
  label: z.strictObject({ from: text, to: text, you: text, destination: text, unknownPlace: text }),
  steps: z.array(text).length(4),
  marks: z.array(text).length(3),
  failed: z.strictObject({ heading: text, text, status: text, stamp: text, retry: text }),
  amount: text.includes('{percent}').includes('{received}').includes('{total}'),
  progress: text,
});

const lines = z.array(text).min(1).max(3).describe('The heading, one entry for each line');

export const errorsSchema = contentFile({
  notFound: z.strictObject({
    title: text,
    heading: lines,
    text,
    home: text,
    skim: text,
    picture: text,
    label: z.strictObject({
      to: text,
      you: text,
      destination: text,
      code: text,
      status: text,
      stamp: text,
    }),
  }),
  notOpened: z.strictObject({
    title: text,
    tape: text.max(9, 'is too long for the tape').describe('The word on the tape'),
    heading: lines,
    code: text.describe('The line under the heading'),
    text,
    retryHint: text,
    reloadHint: text,
    retry: text,
    reload: text,
    busy: text,
    home: text,
    resume: text,
    picture: text,
  }),
});

const menuItem = z.strictObject({
  target: text.describe('The id of the section'),
  label: text,
  color: hexColor,
  listsProjects: z.boolean().optional(),
});
const tip = z.strictObject({ text, picture: picturePath });

export const uiSchema = contentFile({
  modes: z.strictObject({
    label: text,
    skim: text,
    explore: text,
    toSkim: text,
    toExplore: text,
  }),
  menu: z.strictObject({
    label: text,
    navigation: text,
    resume: text,
    explore: z.array(menuItem).min(1),
    skim: z.array(menuItem).min(1),
  }),
  tips: z.strictObject({ label: text, dismiss: text, skim: tip, explore: tip }),
  resume: z.strictObject({
    label: text,
    heading: text,
    download: text,
    downloadShort: text,
    close: text,
    page: text,
    zoomIn: text,
    zoomOut: text,
  }),
  pictures: z.strictObject({ open: text, openWhole: text, close: text }),
  sound: z.strictObject({ label: text, on: text, off: text }),
  footer: z.strictObject({ top: text }),
  skipToContent: text,
  newTab: text,
  copy: text,
  copied: text,
  copyFailed: text,
});
