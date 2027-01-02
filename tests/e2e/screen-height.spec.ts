import { expect, test, type Page } from '@playwright/test';
import { skipLoader } from './helpers';

/** How far the bars of a browser inside another app push the page's height. */
const BARS = 92;

const pageHeight = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight);

/** Changes only the height of the window, as those bars do. */
async function stretch(page: Page, by: number) {
  const { width, height } = page.viewportSize()!;
  const before = await page.evaluate(() => window.innerHeight);
  await page.setViewportSize({ width, height: height + by });
  await expect.poll(() => page.evaluate(() => window.innerHeight)).toBe(before + by);
}

test.beforeEach(({ page }) => skipLoader(page));

test('the page stays still under a finger while the bars of the browser move', async ({
  page,
  hasTouch,
}) => {
  test.skip(!hasTouch, 'Only phones have such bars');
  await page.goto('/');
  await page.locator('#about').getByRole('heading').first().tap();

  const before = await pageHeight(page);
  await stretch(page, BARS);
  expect(await pageHeight(page)).toBe(before);
});

test('the hero fills the screen again after the phone is turned', async ({ page, hasTouch }) => {
  test.skip(!hasTouch, 'Only phones are turned');
  await page.goto('/');
  await page.locator('#about').getByRole('heading').first().tap();

  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: height, height: width });
  await expect(page.locator('#top')).toHaveCSS('height', `${Math.max(width, 480)}px`);
});

test('the hero follows the window on a computer', async ({ page, hasTouch }) => {
  test.skip(hasTouch, 'Phones are tested above');
  await page.goto('/');
  await stretch(page, BARS);
  await expect(page.locator('#top')).toHaveCSS('height', `${page.viewportSize()!.height}px`);
});
