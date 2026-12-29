import { expect, test, type Page } from '@playwright/test';
import ui from '../../src/content/ui.json' with { type: 'json' };
import { skipLoader, watchErrors } from './helpers';

const html = (page: Page) => page.locator('html');
const mode = (page: Page, name: string) =>
  page.getByRole('navigation', { name: ui.modes.label }).getByRole('link', { name });

/** Notes each change that the browser animates, with what the page looked like at its start. */
const watchChanges = (page: Page) =>
  page.addInitScript(() => {
    const start = document.startViewTransition?.bind(document);
    if (!start) return;
    const changes: { to?: string; isMenuOpen: boolean }[] = [];
    Object.assign(window, { changes });
    document.startViewTransition = (update) => {
      changes.push({
        to: document.documentElement.dataset.changing,
        isMenuOpen: document.querySelector('[data-menu-button][aria-expanded="true"]') !== null,
      });
      return start(update);
    };
  });
const changes = (page: Page) => page.evaluate(() => (window as { changes?: unknown }).changes);

test.beforeEach(async ({ page }) => {
  await skipLoader(page);
  await watchChanges(page);
});

test('the page grows out of the switch and goes back into it', async ({ page }) => {
  const problems = watchErrors(page);
  await page.goto('/');
  await mode(page, ui.modes.skim).click();
  await expect(page).toHaveURL(/\/skim$/);
  await expect(html(page)).not.toHaveAttribute('data-changing');

  await mode(page, ui.modes.explore).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(html(page)).not.toHaveAttribute('data-changing');
  expect(await changes(page)).toEqual([
    { to: 'skim', isMenuOpen: false },
    { to: 'explore', isMenuOpen: false },
  ]);
  expect(problems).toEqual([]);
});

test('the menu folds away before the page changes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: ui.menu.label }).click();
  await page.getByRole('link', { name: ui.modes.toSkim }).click();
  await expect(page).toHaveURL(/\/skim$/);
  expect(await changes(page)).toEqual([{ to: 'skim', isMenuOpen: false }]);
});

test('pressing the version you are in changes nothing', async ({ page }) => {
  await page.goto('/skim');
  await mode(page, ui.modes.skim).click();
  await expect(page).toHaveURL(/\/skim$/);
  expect(await changes(page)).toEqual([]);
});

test('the switch works in a browser that cannot animate it', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(document, 'startViewTransition', { value: undefined }),
  );
  await page.goto('/');
  await mode(page, ui.modes.skim).click();
  await expect(page).toHaveURL(/\/skim$/);
});

test('with less movement, the pages only fade', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/skim');
  await mode(page, ui.modes.explore).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(html(page)).not.toHaveAttribute('data-changing');
});
