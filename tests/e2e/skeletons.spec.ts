import { expect, test } from '@playwright/test';
import { skipLoader } from './helpers';

const scenes = ['about', 'work', 'skills', 'experience', 'wins', 'contact'];

test('every scene shows its shapes until it is ready', async ({ page }) => {
  await skipLoader(page);
  await page.goto('/');

  for (const id of scenes) {
    const section = page.locator(`#${id}`);
    const shapes = section.locator('[data-loading]').first();
    await expect(shapes, id).toBeAttached();
    await section.scrollIntoViewIfNeeded();
    await expect(shapes, id).toHaveAttribute('data-loading', 'false');
  }
});
