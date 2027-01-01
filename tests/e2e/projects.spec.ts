import { expect, test, type Page } from '@playwright/test';
import about from '../../src/content/about.json' with { type: 'json' };
import caseStudies from '../../src/content/case-studies.json' with { type: 'json' };
import explore from '../../src/content/explore.json' with { type: 'json' };
import hero from '../../src/content/hero.json' with { type: 'json' };
import projects from '../../src/content/projects.json' with { type: 'json' };
import secondVision from '../../src/content/projects/second-vision/details.json' with { type: 'json' };
import elections from '../../src/content/projects/sg-elections-live/details.json' with { type: 'json' };
import sobre from '../../src/content/projects/sobre/details.json' with { type: 'json' };
import ui from '../../src/content/ui.json' with { type: 'json' };
import { PATIENCE, skipLoader, watchErrors } from './helpers';

const { shelf, showAndTell } = explore;
const { beats } = showAndTell;

const section = (page: Page) => page.getByRole('region', { name: projects.heading });
const inFront = (page: Page) => section(page).getByRole('heading', { level: 3 });
const openWindow = async (page: Page) => {
  await section(page).getByRole('button', { name: shelf.open }).click();
  return page.getByRole('dialog', { name: secondVision.title });
};

test.beforeEach(async ({ page }) => {
  await skipLoader(page);
});

test('the hero leads to the projects, and About me is on the way', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone has the menu instead');
  await page.goto('/');
  await page.getByRole('link', { name: hero.links.work }).click();

  await expect(inFront(page)).toBeInViewport();
  const card = page.getByRole('region', { name: about.heading });
  for (const { value } of about.facts) await expect(card.getByText(value)).toBeAttached();
});

test('the buttons turn the shelf, all the way round', async ({ page }) => {
  await page.goto('/#work');
  await expect(inFront(page)).toHaveText(secondVision.title);

  await section(page).getByRole('button', { name: shelf.next }).click();
  await expect(inFront(page)).toHaveText(elections.title);
  await expect(section(page).getByText(elections.miniMe.says)).toBeVisible();

  await section(page).getByRole('button', { name: shelf.previous }).click();
  await section(page).getByRole('button', { name: shelf.previous }).click();
  await expect(inFront(page)).toHaveText(projects.upcoming.title);
  await expect(section(page).getByRole('link', { name: projects.upcoming.link })).toBeVisible();
  await expect(section(page).getByRole('button', { name: shelf.open })).toHaveCount(0);

  await section(page)
    .getByRole('button', { name: shelf.show.replace('{title}', sobre.title) })
    .click();
  await expect(inFront(page)).toHaveText(sobre.title);
});

test('a button that the mini-me stands in front of still works', async ({ page, isMobile }) => {
  test.skip(isMobile, 'On a phone the mini-me has its own place');
  await page.setViewportSize({ width: 940, height: 900 });
  await page.goto('/#work');
  const button = section(page).getByRole('button', { name: shelf.previous });
  const findMiddle = () =>
    button.evaluate((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      const x = left + width / 2;
      const y = top + height / 2;
      return { x, y, isCovered: document.elementFromPoint(x, y)?.tagName === 'IMG' };
    });
  // The page glides down to the shelf, and the mini-me comes a moment later.
  await expect(async () => {
    const middle = await findMiddle();
    expect(middle.isCovered).toBe(true);
    await page.waitForTimeout(100);
    expect(await findMiddle()).toEqual(middle);
  }).toPass();
  const { x, y } = await findMiddle();

  await page.mouse.click(x, y);

  await expect(inFront(page)).toHaveText(projects.upcoming.title);
});

test('the menu puts a project in front, each time it is asked', async ({ page }) => {
  await page.goto('/');
  const choose = async () => {
    await page.getByRole('button', { name: ui.menu.label }).click();
    await page
      .getByRole('navigation', { name: ui.menu.navigation })
      .getByRole('link', { name: sobre.title })
      .click();
  };
  await choose();
  await expect(inFront(page)).toHaveText(sobre.title);
  await expect(inFront(page)).toBeInViewport();

  await section(page).getByRole('button', { name: shelf.next }).click();
  await expect(inFront(page)).toHaveText(projects.upcoming.title);
  await choose();
  await expect(inFront(page)).toHaveText(sobre.title);
});

test('the window tells four things, then goes on to the next project', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#work');
  const window = await openWindow(page);
  const heading = window.getByRole('heading', { level: 4 });
  await expect(window.getByRole('button', { name: showAndTell.close })).toBeFocused();

  for (const name of [beats.what, beats.contribution, beats.how, beats.result]) {
    await expect(heading).toHaveText(name);
    await window.locator('button', { hasText: showAndTell.next }).click();
  }

  const second = page.getByRole('dialog', { name: elections.title });
  await expect(second.getByRole('heading', { level: 4 })).toHaveText(beats.what);
  await expect(second.getByText(elections.showAndTell.what.text)).toBeVisible();

  await second.getByRole('button', { name: showAndTell.close }).click();
  await expect(second).toBeHidden();
  await expect(inFront(page)).toHaveText(elections.title);
  await expect(section(page).getByRole('button', { name: shelf.open })).toBeFocused();
  expect(errors).toEqual([]);
});

test('the speech bubble points at the mini-me when it stands under it', async ({ page }) => {
  await page.goto('/#work');
  const window = await openWindow(page);
  const picture = window.locator('img[src*="zip-up"]');
  await expect(picture).toBeVisible({ timeout: PATIENCE });

  for (const width of [320, 390, 730, 960]) {
    await page.setViewportSize({ width, height: 900 });
    const tail = (await window.locator('[class*="tail"]').boundingBox())!;
    const miniMe = (await picture.boundingBox())!;
    const middle = miniMe.x + miniMe.width / 2;
    expect(Math.abs(tail.x + tail.width - middle), `at ${width}`).toBeLessThan(6);
  }
});

test('the window works with a keyboard, and Escape closes one thing at a time', async ({
  page,
}) => {
  await page.goto('/#work');
  const window = await openWindow(page);
  const heading = window.getByRole('heading', { level: 4 });

  await page.keyboard.press('ArrowRight');
  await expect(heading).toHaveText(beats.contribution);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(heading).toHaveText(beats.what);

  const code = window.getByRole('button', { name: showAndTell.code });
  await code.click();
  for (const { label, url } of secondVision.links) {
    await expect(window.getByRole('link', { name: label })).toHaveAttribute('href', url);
  }
  await page.keyboard.press('Escape');
  await expect(window.getByRole('link', { name: secondVision.links[0]!.label })).toBeHidden();
  await expect(code).toBeFocused();

  const { alt } = secondVision.pictures.glasses;
  await window.getByRole('button', { name: alt }).click();
  const viewer = page.getByRole('dialog', { name: alt });
  await expect(viewer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer).toHaveCount(0);
  await expect(window).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(window).toBeHidden();
});

test('the case study leads back to the same project on the shelf', async ({ page }) => {
  await page.goto('/#work');
  await section(page).getByRole('button', { name: shelf.next }).click();
  await section(page).getByRole('button', { name: shelf.open }).click();
  const window = page.getByRole('dialog', { name: elections.title });
  await window.getByRole('link', { name: showAndTell.caseStudy }).click();
  await expect(page).toHaveURL(/\/work\/sg-elections-live$/);

  const back = page.getByRole('link', { name: caseStudies.back }).first();
  await expect(back).toHaveAttribute('href', '/#sg-elections-live');
  await back.click();

  await expect(page).toHaveURL(/\/#sg-elections-live$/);
  await expect(inFront(page)).toHaveText(elections.title);
  await expect(inFront(page)).toBeInViewport();
});

test('the picture in the window grows into the cover of the case study', async ({ page }) => {
  await page.addInitScript(() => {
    addEventListener('pagereveal', ({ viewTransition }) => {
      void viewTransition?.ready.then(() => {
        const names = document.getAnimations().map(({ effect }) => {
          return effect instanceof KeyframeEffect ? effect.pseudoElement : null;
        });
        Object.assign(window, { moved: names });
      });
    });
  });
  await page.goto('/#work');
  const dialog = await openWindow(page);
  await dialog.getByRole('link', { name: showAndTell.caseStudy }).click();
  await expect(page).toHaveURL(new RegExp(`/work/${projects.order[0]}$`));

  const moved = () => page.evaluate(() => (window as { moved?: string[] }).moved);
  await expect.poll(moved).toContain('::view-transition-group(project-picture)');
});

test('a browser without 3D shows pictures of the boxes and the mini-me', async ({ page }) => {
  await page.goto('/#work');

  const box = section(page).locator('img[src*="second-vision%2Fbox"]');
  await expect(box).toBeVisible({ timeout: PATIENCE });
  await expect(section(page).locator('img[src*="zip-up"]').first()).toBeVisible();
});

test('the page never scrolls sideways', async ({ page }) => {
  await page.goto('/');
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(extra).toBe(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the words are there', async ({ page }) => {
    await page.goto('/#work');

    await expect(inFront(page)).toHaveText(secondVision.title);
    await expect(section(page).getByText(secondVision.brief)).toBeVisible();
    await expect(page.getByText(about.lead)).toBeVisible();
  });
});
