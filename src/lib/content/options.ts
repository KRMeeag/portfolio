/** The names that content files can choose from. Each one has a drawing or a 3D model. */

export const outfits = [
  'jacket',
  'hoodie',
  'cardigan',
  'apron',
  'sweater',
  'zip-up',
  'barong',
] as const;

export const eyewear = ['none', 'square', 'round', 'goggles'] as const;

export const props = [
  'code',
  'crt',
  'keycap',
  'duck',
  'loop',
  'cloud',
  'rack',
  'container',
  'spool',
  'printer',
  'calipers',
  'gluegun',
  'iron',
  'breadboard',
  'board',
  'bulb',
  'trophy',
  'laptop',
  'pizza',
  'can',
  'mug',
  'volcano',
  'lomi',
  'fish',
] as const;

export const skillIcons = [
  'react',
  'nextdotjs',
  'angular',
  'typescript',
  'javascript',
  'tailwindcss',
  'sass',
  'html5',
  'framer',
  'nodedotjs',
  'express',
  'fastapi',
  'python',
  'java',
  'springboot',
  'api',
  'sql',
  'postgresql',
  'supabase',
  'mongodb',
  'docker',
  'githubactions',
  'jenkins',
  'git',
  'linux',
  'vercel',
  'railway',
  'jira',
  'claude',
  'yolo',
  'hailo',
  'vision',
  'fiftyone',
  'scikitlearn',
  'jupyter',
  'anaconda',
  'raspberrypi',
  'solder',
] as const;

export const awardModels = ['trophy', 'medal', 'cap', 'rosette', 'star'] as const;

export const boxObjects = ['glasses', 'ballot-box', 'receipt'] as const;

export const caseStudySections = [
  'context',
  'ownership',
  'approach',
  'execution',
  'challenges',
  'outcomes',
] as const;

export type CaseStudySection = (typeof caseStudySections)[number];

export const contactLinks = ['linkedin', 'github'] as const;

export type ContactWay = 'email' | (typeof contactLinks)[number];
