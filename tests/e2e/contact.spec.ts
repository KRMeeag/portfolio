import { expect, test, type Page } from '@playwright/test';
import contact from '../../src/content/contact.json' with { type: 'json' };
import explore from '../../src/content/explore.json' with { type: 'json' };
import hero from '../../src/content/hero.json' with { type: 'json' };
import ui from '../../src/content/ui.json' with { type: 'json' };
import { skipLoader, watchErrors } from './helpers';

const { emailAddress, emailCopied } = explore.contact;

const section = (page: Page) => page.getByRole('region', { name: contact.heading });
const copy = (page: Page) =>
  section(page).getByRole('button', { name: `${ui.copy} ${emailAddress}` });

test.beforeEach(async ({ page }) => {
  await skipLoader(page);
});

test('the hero leads to every way to get in touch', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.getByRole('link', { name: hero.links.contact }).click();

  const mail = section(page).getByRole('link', { name: contact.email });
  await expect(mail).toBeInViewport();
  await expect(mail).toHaveAttribute('href', `mailto:${contact.email}`);
  for (const { label, url } of contact.links)
    await expect(section(page).getByRole('link', { name: label })).toHaveAttribute('href', url);
  expect(errors).toEqual([]);
});

test('the menu leads there too', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: ui.menu.label }).click();
  await page
    .getByRole('navigation', { name: ui.menu.navigation })
    .getByRole('link', { name: ui.menu.explore.at(-1)!.label })
    .click();
  await expect(copy(page)).toBeInViewport();
});

test('the address can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#contact');
  await copy(page).click();

  await expect(section(page).getByRole('status')).toHaveText(emailCopied);
  await expect(section(page).getByRole('button', { name: ui.copied })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(contact.email);
  await expect(copy(page)).toBeVisible();
});

test('a browser that refuses to copy says so', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('No'));
    document.execCommand = () => false;
  });
  await page.goto('/#contact');
  await copy(page).click();

  await expect(section(page).getByRole('status')).toHaveText(ui.copyFailed);
});

test('a browser without 3D shows a picture of the mini-me', async ({ page }) => {
  await page.goto('/#contact');
  await page.mouse.wheel(0, 40);
  await expect(section(page).locator('img[src*="quarter-zip"]')).toBeVisible();
});

test('Explore never scrolls sideways', async ({ page }) => {
  for (const width of [320, 390, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(extra, `at ${width}px`).toBe(0);
  }
});
