import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as content from '@/lib/content';
import { getPicture } from '@/lib/pictures';
import { contentFiles, texts } from './files';

const all = contentFiles.flatMap(({ file, json }) =>
  texts(json).map(([address, text]) => ({ where: `${file}${address}`, text })),
);

describe('content', () => {
  it('matches its schemas', async () => {
    expect(content.site.name).toBe('Kenth Magbanua');
    await expect(content.getProjects()).resolves.toHaveLength(content.projects.order.length);
  });

  it('lists every project folder', () => {
    const folders = readdirSync('src/content/projects');
    expect([...content.projects.order].sort()).toEqual(folders.sort());
  });

  it('only sends award stories to projects that exist', () => {
    for (const { story } of content.awards.awards) {
      if (story.project) expect(content.projects.order).toContain(story.project);
    }
  });

  it('only uses pictures that exist', () => {
    const pictures = all.filter(({ text }) => text.startsWith('/images/'));
    expect(pictures.length).toBeGreaterThan(0);
    for (const { where, text } of pictures) {
      expect(existsSync(join('public', text)), `${where}: ${text}`).toBe(true);
      expect(getPicture(text).width, where).toBeGreaterThan(0);
    }
  });
});

describe('copy', () => {
  it('has no em dashes', () => {
    expect(all.filter(({ text }) => text.includes('—'))).toEqual([]);
  });

  it('has no phone numbers', () => {
    expect(all.filter(({ text }) => /\+?\d[\d\s().-]{8,}\d/.test(text))).toEqual([]);
  });

  it('has no spaces at the ends', () => {
    // A program needs its indents.
    const prose = all.filter(({ where }) => !where.includes('/screens/terminal/'));
    expect(prose.filter(({ text }) => text !== text.trim())).toEqual([]);
  });
});
