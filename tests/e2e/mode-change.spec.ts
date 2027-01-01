import { expect, test, type Page } from '@playwright/test';
import ui from '../../src/content/ui.json' with { type: 'json' };
import { changeIsOver, skipLoader, watchErrors } from './helpers';

const mode = (page: Page, name: string) =>
  page.getByRole('navigation', { name: ui.modes.label }).getByRole('link', { name });

/** Notes each change that is animated, with what the page looked like at its start. */
const watchChanges = (page: Page) =>
  page.addInitScript(() => {
    const changes: { to?: string; isMenuOpen: boolean }[] = [];
    Object.assign(window, { changes });
    new MutationObserver(() => {
      const to = document.documentElement.dataset.changing;
      if (!to) return;
      const isMenuOpen =
        document.querySelector('[data-menu-button][aria-expanded="true"]') !== null;
      changes.push({ to, isMenuOpen });
    }).observe(document, { subtree: true, attributeFilter: ['data-changing'] });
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
  await changeIsOver(page);

  await mode(page, ui.modes.explore).click();
  await expect(page).toHaveURL(/\/$/);
  await changeIsOver(page);
  expect(await changes(page)).toEqual([
    { to: 'skim', isMenuOpen: false },
    { to: 'explore', isMenuOpen: false },
  ]);
  expect(problems).toEqual([]);
});

test('Skim grows over Explore, which stays where it is until it is covered', async ({ page }) => {
  // Notes what lies under Skim when it starts, and whether the browser takes a picture instead.
  await page.addInitScript(() => {
    const notes = { under: '', pictures: 0 };
    Object.assign(window, { notes });
    const start = document.startViewTransition?.bind(document);
    if (start) {
      document.startViewTransition = (update) => {
        notes.pictures += 1;
        return start(update);
      };
    }
    new MutationObserver(() => {
      if (notes.under || !document.querySelector('[data-cover]')) return;
      const { top = -1 } = document.querySelector('#work')?.getBoundingClientRect() ?? {};
      notes.under = `work at ${Math.round(top)}, ${document.querySelectorAll('main').length} pages`;
    }).observe(document, { subtree: true, childList: true });
  });
  await page.goto('/');
  await page
    .locator('#work')
    .evaluate((section) => section.scrollIntoView({ behavior: 'instant' }));
  const top = await page
    .locator('#work')
    .evaluate((section) => Math.round(section.getBoundingClientRect().top));

  await mode(page, ui.modes.skim).click();
  await expect(page).toHaveURL(/\/skim$/);
  await changeIsOver(page);
  expect(await page.evaluate(() => (window as { notes?: unknown }).notes)).toEqual({
    under: `work at ${top}, 2 pages`,
    pictures: 0,
  });
  await expect(page.locator('main')).toHaveCount(1);
  await expect(page.locator('#work')).toHaveCount(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('the back button leads from Skim to Explore', async ({ page }) => {
  await page.goto('/');
  await mode(page, ui.modes.skim).click();
  await expect(page).toHaveURL(/\/skim$/);
  await changeIsOver(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#work')).toHaveCount(1);
  await expect(page.locator('main')).toHaveCount(1);
});

test('the back button wins while Skim grows', async ({ page }) => {
  await page.goto('/skim');
  await mode(page, ui.modes.explore).click();
  await expect(page).toHaveURL(/\/$/);
  await changeIsOver(page);
  await mode(page, ui.modes.skim).click();
  await page.waitForSelector('[data-cover]');
  await page.evaluate(() => history.back());
  await expect(page).toHaveURL(/\/skim$/);
  await changeIsOver(page);
  await expect(page.locator('main')).toHaveCount(1);
  await page.goForward();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#work')).toHaveCount(1);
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
  await changeIsOver(page);
  await mode(page, ui.modes.explore).click();
  await expect(page).toHaveURL(/\/$/);
});

test('with less movement, the pages only fade', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await mode(page, ui.modes.skim).click();
  await expect(page).toHaveURL(/\/skim$/);
  await changeIsOver(page);
  await mode(page, ui.modes.explore).click();
  await expect(page).toHaveURL(/\/$/);
  await changeIsOver(page);
});
