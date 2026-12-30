import { expect, test } from '@playwright/test';
import about from '../../src/content/about.json' with { type: 'json' };
import { skipLoader } from './helpers';

const WIDTHS = [320, 390, 600, 768, 900, 1024, 1200, 1440];

test('every word of About me fits, on any width', async ({ page }) => {
  await skipLoader(page);
  await page.goto('/#about');
  const section = page.getByRole('region', { name: about.heading });
  const miniMe = section.getByRole('img', { name: about.miniMe.description });
  const lead = section.getByText(about.lead);

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    for (const { label, value } of about.facts) {
      const overflow = await section
        .getByText(value)
        .evaluate((element) => element.scrollWidth - element.clientWidth);
      expect(overflow, `${label} at ${width}`).toBeLessThanOrEqual(0);
    }
    const [window, words] = [await miniMe.boundingBox(), await lead.boundingBox()];
    const isBeside = words!.x > window!.x + window!.width;
    if (isBeside) expect(window!.width, `the window at ${width}`).toBeLessThan(words!.width * 1.2);
  }
});
