import { expect, test } from '@playwright/test';
import projects from '../../src/content/projects.json' with { type: 'json' };

const pages = ['/', '/skim', ...projects.order.map((slug) => `/work/${slug}`)];

for (const path of pages) {
  test(`${path} has a picture for link previews`, async ({ request }) => {
    const html = await (await request.get(path)).text();
    const read = (property: string) =>
      html.match(new RegExp(`<meta property="${property}" content="([^"]+)"`))?.[1];
    expect(read('og:image:alt')).toBeTruthy();

    const { pathname } = new URL(read('og:image')!);
    const picture = await request.get(pathname);
    expect(picture.headers()['content-type']).toBe('image/png');
    const file = await picture.body();
    // A PNG file says its width and height right after its name.
    expect([file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual([1200, 630]);
  });
}
