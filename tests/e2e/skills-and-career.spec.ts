import { expect, test, type Page } from '@playwright/test';
import career from '../../src/content/career.json' with { type: 'json' };
import skills from '../../src/content/skills.json' with { type: 'json' };
import { skipLoader, watchErrors } from './helpers';

const [first, second] = skills.groups;
const last = skills.groups.at(-1);

const section = (page: Page) => page.getByRole('region', { name: skills.heading });
const tab = (page: Page, name: string) => section(page).getByRole('tab', { name });

test.beforeEach(async ({ page }) => {
  await skipLoader(page);
});

test('each group of skills has its own tab', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#skills');
  await expect(section(page).getByText(first!.skills[0]!.name)).toBeVisible();

  await tab(page, second!.name).click();
  for (const { name } of second!.skills)
    await expect(
      section(page).getByRole('listitem').getByText(name, { exact: true }),
    ).toBeVisible();
  await expect(section(page).getByText(first!.skills[0]!.name)).toBeHidden();
  expect(errors).toEqual([]);
});

test('the arrow keys go through the groups, all the way round', async ({ page }) => {
  await page.goto('/#skills');
  await tab(page, first!.name).focus();

  await page.keyboard.press('ArrowLeft');
  await expect(tab(page, last!.name)).toBeFocused();
  await expect(tab(page, last!.name)).toHaveAttribute('aria-selected', 'true');

  await page.keyboard.press('ArrowRight');
  await expect(tab(page, first!.name)).toBeFocused();
  await expect(section(page).getByRole('tabpanel')).toHaveCount(1);
});

test('the picture follows the skill that is pointed at', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Nothing to point with');
  await page.goto('/#skills');
  const [, skill] = first!.skills;
  await section(page).getByText(skill!.name, { exact: true }).hover();

  await expect(section(page).getByRole('img', { name: skill!.name })).toBeAttached();
});

test('Career so far lists every role, newest first, and leads to the contact details', async ({
  page,
}) => {
  await page.goto('/#experience');
  const roles = page.getByRole('region', { name: career.heading });

  await expect(roles.getByRole('heading', { level: 3 })).toHaveText([
    career.next.title,
    ...career.roles.map(({ title }) => title),
  ]);
  await roles.getByRole('link', { name: career.next.link }).click();
  await expect(page.locator('#contact')).toBeInViewport();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every skill is on the page', async ({ page }) => {
    await page.goto('/');
    for (const group of skills.groups)
      await expect(section(page).getByText(group.skills[0]!.name, { exact: true })).toBeVisible();
  });
});

for (const { heading, id } of [
  { heading: skills.heading, id: 'skills' },
  { heading: career.heading, id: 'experience' },
]) {
  test(`every word of "${heading}" fits, on any width`, async ({ page }) => {
    await page.goto(`/#${id}`);
    const section = page.getByRole('region', { name: heading });
    const words = section.getByRole('heading', { name: heading, level: 2 }).locator('xpath=..');

    for (const width of [320, 390, 600, 768, 900, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const tooWide = await section.locator('h3, p, button, a, li').evaluateAll((elements) =>
        elements
          .filter((element) => element.scrollWidth > element.clientWidth + 1)
          .filter((element) => getComputedStyle(element).display !== 'inline')
          .map((element) => element.textContent),
      );
      expect(tooWide, `at ${width}`).toEqual([]);
      const { width: share } = (await words.boundingBox())!;
      expect(share, `the words at ${width}`).toBeGreaterThan(width * 0.42);
    }
  });
}
