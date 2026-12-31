import { expect, test, type Page } from '@playwright/test';
import skim from '../../src/content/skim.json' with { type: 'json' };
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

/** Keeps the pictures back until the returned function is called. */
async function holdPictures(page: Page) {
  let release = () => {};
  const isReleased = new Promise<void>((resolve) => (release = resolve));
  await page.route(/_next\/image/, async (route) => {
    await isReleased;
    await route.continue();
  });
  return release;
}

test('a picture has a skeleton in its place until it has loaded', async ({ page }) => {
  const release = await holdPictures(page);
  await page.goto('/skim', { waitUntil: 'commit' });
  const picture = page
    .getByRole('region', { name: skim.projects.heading })
    .getByRole('button', { name: /\. / })
    .first();
  const skeleton = picture.locator('[class*="skeleton"]');

  await expect(skeleton).toBeVisible();
  const [place, shape] = [await picture.boundingBox(), await skeleton.boundingBox()];
  expect(shape).toEqual(place);

  release();
  await expect(skeleton).toHaveCount(0);
});

test('nothing moves in a skeleton when the visitor asked for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await holdPictures(page);
  await page.goto('/skim', { waitUntil: 'commit' });
  const skeleton = page.locator('[class*="skeleton"]').first();
  await expect(skeleton).toBeVisible();

  const animation = await skeleton.evaluate(
    (element) => getComputedStyle(element, '::after').animationName,
  );
  expect(animation).toBe('none');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('there are no skeletons', async ({ page }) => {
    await page.goto('/skim');
    await expect(page.locator('[class*="skeleton"]').first()).toBeHidden();
  });
});
