import { expect, test, type Page } from '@playwright/test';
import explore from '../../src/content/explore.json' with { type: 'json' };
import ui from '../../src/content/ui.json' with { type: 'json' };
import { skipLoader, watchErrors } from './helpers';

const speaker = (page: Page) =>
  page.getByRole('button', { name: ui.sound.label, exact: true }).filter({ visible: true });
const menu = (page: Page) => page.getByRole('button', { name: ui.menu.label });
const mode = (page: Page, name: string) =>
  page.getByRole('navigation', { name: ui.modes.label }).getByRole('link', { name });

/** Counts the tones that the page starts. */
const listen = (page: Page) =>
  page.addInitScript(() => {
    const { start } = OscillatorNode.prototype;
    const counter = Object.assign(window, { tones: 0 });
    OscillatorNode.prototype.start = function (...when) {
      counter.tones += 1;
      return start.apply(this, when);
    };
  });
const tones = (page: Page) => page.evaluate(() => (window as { tones?: number }).tones ?? 0);
const turnedOn = (page: Page) =>
  page.addInitScript(() => localStorage.setItem('sound', localStorage.getItem('sound') ?? 'on'));

/**
 * The first press starts the browser's audio. On a busy computer that can take so long that the
 * site drops the sound, because it would come too late. So this presses until one is heard.
 */
const wakeAudio = (page: Page) =>
  expect(async () => {
    await menu(page).click();
    await menu(page).click();
    expect(await tones(page)).toBeGreaterThan(0);
  }).toPass();

test.beforeEach(async ({ page }) => {
  await skipLoader(page);
  await listen(page);
});

test('sound is off, and the speaker turns it on for this and the next visit', async ({ page }) => {
  const problems = watchErrors(page);
  await page.goto('/');
  await expect(speaker(page)).toHaveAttribute('aria-pressed', 'false');
  await menu(page).click();
  await menu(page).click();
  expect(await tones(page)).toBe(0);

  await speaker(page).click();
  await expect(speaker(page)).toHaveAttribute('aria-pressed', 'true');
  await wakeAudio(page);

  await page.reload();
  await expect(speaker(page)).toHaveAttribute('aria-pressed', 'true');
  expect(problems).toEqual([]);
});

test('the menu has the same switch', async ({ page }) => {
  await page.goto('/');
  await menu(page).click();
  const row = page.getByRole('switch', { name: ui.sound.label });
  await expect(row).toHaveAttribute('aria-checked', 'false');

  await row.click();
  await expect(row).toHaveAttribute('aria-checked', 'true');
  await expect(speaker(page)).toHaveAttribute('aria-pressed', 'true');
  await row.press('Space');
  await expect(speaker(page)).toHaveAttribute('aria-pressed', 'false');
});

test('windows can be heard when they open and close', async ({ page }) => {
  await turnedOn(page);
  await page.goto('/');
  await wakeAudio(page);
  await page.waitForTimeout(300);
  const beforeOpening = await tones(page);
  await page.getByRole('button', { name: explore.awards.open }).first().click();
  await expect.poll(() => tones(page)).toBeGreaterThan(beforeOpening);

  await page.waitForTimeout(300);
  const beforeClosing = await tones(page);
  await page.keyboard.press('Escape');
  await expect.poll(() => tones(page)).toBeGreaterThan(beforeClosing);
});

test('Skim is silent, except for the switch to Explore', async ({ page }) => {
  await turnedOn(page);
  await page.goto('/');
  await wakeAudio(page);
  await mode(page, ui.modes.skim).click();
  await expect(page).toHaveURL(/\/skim$/);
  await expect(speaker(page)).toHaveCount(0);

  await page.waitForTimeout(1000);
  const before = await tones(page);
  await menu(page).click();
  await expect(page.getByRole('switch', { name: ui.sound.label })).toHaveCount(0);
  await menu(page).click();
  expect(await tones(page)).toBe(before);

  await mode(page, ui.modes.explore).click();
  await expect.poll(() => tones(page)).toBeGreaterThan(before);
});
