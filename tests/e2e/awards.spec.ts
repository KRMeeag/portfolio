import { expect, test, type Page } from '@playwright/test';
import awards from '../../src/content/awards.json' with { type: 'json' };
import explore from '../../src/content/explore.json' with { type: 'json' };
import { skipLoader, watchErrors } from './helpers';

const { awards: labels } = explore;
const all = awards.awards;
const [first, second] = all;
const last = all.at(-1);

const shelf = (page: Page) => page.getByRole('region', { name: awards.heading });
const story = (page: Page) => page.getByRole('dialog');
const open = (page: Page, index: number) =>
  shelf(page).getByRole('button', { name: labels.open }).nth(index).click();
const position = (index: number) =>
  labels.position.replace('{current}', `${index}`).replace('{total}', `${all.length}`);

test.beforeEach(async ({ page }) => {
  await skipLoader(page);
  await page.goto('/#wins');
});

test('every award opens its own story, and the stories go round', async ({ page }) => {
  const errors = watchErrors(page);
  await expect(shelf(page).getByRole('listitem')).toHaveCount(all.length);

  await open(page, 0);
  await expect(story(page).getByText(first!.story.lead)).toBeVisible();
  await expect(story(page).getByText(position(1), { exact: true })).toBeVisible();

  await story(page).getByRole('button', { name: labels.nextStory }).click();
  await expect(story(page).getByText(second!.story.lead)).toBeVisible();
  await expect(story(page).getByText(first!.story.lead)).toBeHidden();

  await story(page).getByRole('button', { name: labels.previousStory }).click();
  await story(page).getByRole('button', { name: labels.previousStory }).click();
  await expect(story(page).getByText(last!.story.lead)).toBeVisible();
  expect(errors).toEqual([]);
});

test('the keyboard is enough to read them all', async ({ page }) => {
  const opener = shelf(page).getByRole('button', { name: labels.open }).nth(1);
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(story(page).getByText(second!.story.lead)).toBeVisible();

  await page.keyboard.press('ArrowLeft');
  await expect(story(page).getByText(first!.story.lead)).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(story(page)).toBeHidden();
  await expect(opener).toBeFocused();
});

test('a certificate opens larger, and closing it keeps the story', async ({ page }) => {
  const [picture] = first!.story.pictures;
  await open(page, 0);
  await story(page).getByRole('button', { name: picture!.alt }).click();
  const viewer = page.getByRole('dialog', { name: picture!.alt });
  await expect(viewer).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(page.getByText(first!.story.lead)).toBeVisible();
});

test('a browser without 3D shows pictures of the awards', async ({ page }) => {
  await shelf(page).getByRole('listitem').first().scrollIntoViewIfNeeded();
  await expect(shelf(page).locator('img[src*="trophy"]').first()).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every story is on the page', async ({ page }) => {
    for (const { story } of all) await expect(page.getByText(story.lead)).toBeVisible();
  });
});
