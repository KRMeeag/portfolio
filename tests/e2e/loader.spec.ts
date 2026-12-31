import { expect as baseExpect, test, type Page } from '@playwright/test';
import hero from '../../src/content/hero.json' with { type: 'json' };
import loader from '../../src/content/loader.json' with { type: 'json' };
import site from '../../src/content/site.json' with { type: 'json' };
import ui from '../../src/content/ui.json' with { type: 'json' };
import { changeIsOver, PATIENCE, watchErrors } from './helpers';

const expect = baseExpect.configure({ timeout: PATIENCE });

test.slow();
test.use({
  actionTimeout: PATIENCE,
  launchOptions: {
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  },
});

const models = /\.glb$/;
const greeting = (page: Page) => page.getByText(hero.traits[0]!.line, { exact: true });
const skimFromLoader = (page: Page) => page.getByRole('link', { name: loader.skim });
const mode = (page: Page, name: string) =>
  page.getByRole('navigation', { name: ui.modes.label }).getByRole('link', { name });
/** The outline of the mini-me, while the real one loads. */
const outline = (page: Page) => page.locator('#top [data-loading]');

test('the parcel opens and the hero is behind it', async ({ page }) => {
  const problems = watchErrors(page);
  const response = await page.goto('/');

  expect(response?.status()).toBe(200);
  await expect(skimFromLoader(page)).toBeVisible();
  await expect(greeting(page)).toBeHidden();

  await expect(greeting(page)).toBeVisible();
  await expect(skimFromLoader(page)).toHaveCount(0);
  await expect(page.locator('#top canvas[data-engine]')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(hero.heading);
  expect(problems).toEqual([]);
});

test('someone in a hurry can leave the loading screen for Skim', async ({ page }) => {
  await page.route(models, () => {});
  await page.goto('/');
  await skimFromLoader(page).click();

  await expect(page).toHaveURL(/\/skim$/);
  await changeIsOver(page);
  await expect(page.getByRole('heading', { level: 1, name: site.name })).toBeVisible();
});

test('a failed download says so, and can be tried again', async ({ page }) => {
  await page.route(models, (route) => route.abort());
  await page.goto('/');
  await expect(page.getByText(loader.failed.heading)).toBeVisible();
  await expect(skimFromLoader(page)).toBeVisible();

  await page.unroute(models);
  await page.getByRole('button', { name: loader.failed.retry }).click();

  await expect(greeting(page)).toBeVisible();
});

test('a visit that starts in Skim gets a skeleton and no parcel', async ({ page }) => {
  let release = () => {};
  const isReleased = new Promise<void>((resolve) => (release = resolve));
  await page.route(models, async (route) => {
    await isReleased;
    await route.continue();
  });
  await page.goto('/skim');
  await mode(page, ui.modes.explore).click();

  await expect(greeting(page)).toBeVisible();
  await expect(outline(page)).toBeVisible();
  await expect(skimFromLoader(page)).toHaveCount(0);

  await page.reload();
  await expect(greeting(page)).toBeVisible();
  await expect(outline(page)).toBeVisible();
  await expect(skimFromLoader(page)).toHaveCount(0);

  release();
  await expect(outline(page)).toBeHidden();
  await expect(page.locator('#top canvas[data-engine]')).toBeVisible();
});

test('without the parcel, a failed download ends in a picture', async ({ page }) => {
  await page.route(models, (route) => route.abort());
  await page.goto('/skim');
  await mode(page, ui.modes.explore).click();

  await expect(page.locator('#top img[src*="jacket"]')).toBeVisible();
  await expect(outline(page)).toBeHidden();
  await expect(page.getByText(loader.failed.heading)).toHaveCount(0);
});

test('a visit that starts in Explore keeps its parcel, also after a look at Skim', async ({
  page,
}) => {
  await page.route(models, () => {});
  await page.goto('/');
  await expect(skimFromLoader(page)).toBeVisible();
  await expect(outline(page)).toBeHidden();

  await skimFromLoader(page).click();
  await mode(page, ui.modes.explore).click();
  await expect(skimFromLoader(page)).toBeVisible();
});
