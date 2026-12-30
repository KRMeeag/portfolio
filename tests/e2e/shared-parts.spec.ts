import { expect, test } from '@playwright/test';
import resume from '../../src/content/resume.json' with { type: 'json' };
import ui from '../../src/content/ui.json' with { type: 'json' };
import { watchErrors } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/skim');
});

test('the menu opens, closes, and gives the focus back', async ({ page }) => {
  const button = page.getByRole('button', { name: ui.menu.label });
  const menu = page.getByRole('navigation', { name: ui.menu.navigation });

  await button.click();
  await expect(menu.getByRole('link', { name: ui.menu.skim[0]?.label })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
});

test('a click beside the menu closes it', async ({ page }) => {
  await page.getByRole('button', { name: ui.menu.label }).click();
  const menu = page.getByRole('navigation', { name: ui.menu.navigation });
  await expect(menu).toBeVisible();

  await page.mouse.click(4, 600);

  await expect(menu).toBeHidden();
});

test('the résumé opens over the page and offers the PDF', async ({ page }) => {
  const errors = watchErrors(page);
  await page.getByRole('button', { name: ui.menu.label }).click();
  const menu = page.getByRole('navigation', { name: ui.menu.navigation });
  await menu.getByRole('link', { name: ui.menu.resume }).click();

  const window = page.getByRole('dialog', { name: ui.resume.heading });
  await expect(window.getByRole('img', { name: resume.picture.alt })).toBeVisible();
  await expect(window.locator('a[download]')).toHaveAttribute('href', resume.pdf);
  const close = window.getByRole('button', { name: ui.resume.close });
  await expect(close).toBeFocused();

  await close.click();
  await expect(window).toBeHidden();
  await expect(page.getByRole('button', { name: ui.menu.label })).toBeFocused();
  expect(errors).toEqual([]);
});

test('the résumé file is there', async ({ request }) => {
  const response = await request.get(resume.pdf);

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('application/pdf');
});

test('the page never scrolls sideways', async ({ page }) => {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(extra).toBe(0);
});
