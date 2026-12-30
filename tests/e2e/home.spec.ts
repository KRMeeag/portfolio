import { expect, test } from '@playwright/test';
import { watchErrors } from './helpers';

test('the first page opens without errors', async ({ page }) => {
  const errors = watchErrors(page);

  const response = await page.goto('/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});

test('an unknown address is a real 404', async ({ page }) => {
  const response = await page.goto('/no-such-page');

  expect(response?.status()).toBe(404);
});
