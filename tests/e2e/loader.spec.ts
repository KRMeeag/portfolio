import { expect as baseExpect, test, type Page } from '@playwright/test';
import hero from '../../src/content/hero.json' with { type: 'json' };
import loader from '../../src/content/loader.json' with { type: 'json' };
import site from '../../src/content/site.json' with { type: 'json' };
import { watchErrors } from './helpers';

/** Without a graphics card, preparing the 3D scene keeps the page busy for many seconds. */
const PATIENCE = 25_000;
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
