import { expect, test, type Page } from '@playwright/test';
import hero from '../../src/content/hero.json' with { type: 'json' };
import loader from '../../src/content/loader.json' with { type: 'json' };
import ui from '../../src/content/ui.json' with { type: 'json' };
import { changeIsOver, skipLoader, watchErrors } from './helpers';

const models = /\.glb$/;
const [first, second] = hero.traits;
const greeting = (page: Page) => page.getByText(first!.line, { exact: true });
const mode = (page: Page, name: string) =>
  page.getByRole('navigation', { name: ui.modes.label }).getByRole('link', { name });
const skimFromLoader = (page: Page) => page.getByRole('link', { name: loader.skim });

/** Marks the browser as one that has been here before. */
const returnTo = async (page: Page) => {
  await skipLoader(page);
  await page.goto('/');
};

test('a returning visitor goes straight to the hero', async ({ page }) => {
  const problems = watchErrors(page);
  await returnTo(page);

  await expect(greeting(page)).toBeVisible();
  await expect(skimFromLoader(page)).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('the visitor chooses a line, and pauses the rest', async ({ page }) => {
  await returnTo(page);
  await page.getByRole('button', { name: hero.controls.pause }).click();
  await page
    .getByRole('button', { name: hero.controls.show.replace('{label}', second!.label) })
    .click();

  await expect(page.getByText(second!.line, { exact: true })).toHaveCSS('opacity', '1');
  await expect(greeting(page)).toHaveCSS('opacity', '0');
  await expect(page.getByRole('button', { name: hero.controls.play })).toBeVisible();
});

test('the switch goes to Skim and back', async ({ page }) => {
  const problems = watchErrors(page);
  await returnTo(page);
  await expect(mode(page, ui.modes.explore)).toHaveAttribute('aria-current', 'page');

  await mode(page, ui.modes.skim).click();
  await expect(page).toHaveURL(/\/skim$/);
  await changeIsOver(page);
  await expect(mode(page, ui.modes.skim)).toHaveAttribute('aria-current', 'page');

  await mode(page, ui.modes.explore).click();
  await expect(greeting(page)).toBeVisible();
  expect(problems).toEqual([]);
});

test('the menu offers the other version, and the tip makes room for it', async ({ page }) => {
  await returnTo(page);
  const tip = page.getByRole('complementary', { name: ui.tips.label });
  await expect(tip).toContainText(ui.tips.explore.text, { timeout: 10_000 });

  await page.getByRole('button', { name: ui.menu.label }).click();
  await expect(tip).toBeHidden();
  await page.getByRole('link', { name: ui.modes.toSkim }).click();

  await expect(page).toHaveURL(/\/skim$/);
  await changeIsOver(page);
  await page.getByRole('button', { name: ui.menu.label }).click();
  await expect(page.getByRole('link', { name: ui.modes.toExplore })).toHaveAttribute('href', '/');
});

test('the tip about Explore can be closed, and stays closed', async ({ page }) => {
  const tip = page.getByRole('complementary', { name: ui.tips.label });
  await page.goto('/skim');
  await expect(tip).toContainText(ui.tips.skim.text);

  await tip.getByRole('button', { name: ui.tips.dismiss }).click();
  await expect(tip).toBeHidden();

  await page.reload();
  await page.waitForTimeout(2500);
  await expect(tip).toBeHidden();
});

test('Skim never loads the 3D models', async ({ page }) => {
  const loaded: string[] = [];
  page.on('request', (request) => models.test(request.url()) && loaded.push(request.url()));
  await page.goto('/skim');
  await page.waitForLoadState('networkidle');

  expect(loaded).toEqual([]);
});

test('a browser without 3D shows a picture of the mini-me', async ({ page }) => {
  await returnTo(page);

  await expect(page.locator('#top img[src*="jacket"]')).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the hero is there from the start', async ({ page }) => {
    await page.goto('/');

    await expect(greeting(page)).toBeVisible();
    await expect(skimFromLoader(page)).toBeHidden();
  });
});

test.describe('with less movement', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('the lines wait for the visitor', async ({ page }) => {
    await returnTo(page);

    await expect(page.getByRole('button', { name: hero.controls.play })).toBeVisible();
  });
});
