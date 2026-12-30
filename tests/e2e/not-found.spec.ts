import { expect, test } from '@playwright/test';
import errors from '../../src/content/errors.json' with { type: 'json' };
import site from '../../src/content/site.json' with { type: 'json' };

const words = errors.notFound;

test('an unknown address is a real 404 that shows the address', async ({ page }) => {
  const response = await page.goto('/work/secnd-vision');

  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle(`${words.title} | ${site.name}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(new RegExp(words.heading[0]!));
  await expect(page.getByText('/work/secnd-vision')).toBeVisible();
});

test('a very long address stays inside its label', async ({ page }) => {
  await page.goto(`/${'long-'.repeat(60)}`);

  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(extra).toBe(0);
});

test('the visitor can go back to the start, or to Skim', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByRole('link', { name: words.home })).toHaveAttribute('href', '/');

  await page.getByRole('link', { name: words.skim }).click();

  await expect(page).toHaveURL(/\/skim$/);
  await expect(page.getByRole('heading', { level: 1, name: site.name })).toBeVisible();
});

test('the 3D preview for developers is not on the live site', async ({ page }) => {
  const response = await page.goto('/dev');

  expect(response?.status()).toBe(404);
});
