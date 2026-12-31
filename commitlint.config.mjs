/** Conventional Commits, with the scopes this project uses. See CLAUDE.md. */
const config = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 72],
    'scope-enum': [
      2,
      'always',
      [
        'about',
        'awards',
        'career',
        'contact',
        'content',
        'deps',
        'errors',
        'hero',
        'loader',
        'projects',
        'seo',
        'skills',
        'skim',
        'sound',
        'three',
        'ui',
      ],
    ],
  },
};

export default config;
