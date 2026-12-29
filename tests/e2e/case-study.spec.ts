import { expect, test, type Page } from '@playwright/test';
import caseStudies from '../../src/content/case-studies.json' with { type: 'json' };
import caseStudy from '../../src/content/projects/second-vision/case-study.json' with { type: 'json' };
import project from '../../src/content/projects/second-vision/details.json' with { type: 'json' };
import skim from '../../src/content/skim.json' with { type: 'json' };
import site from '../../src/content/site.json' with { type: 'json' };
import ui from '../../src/content/ui.json' with { type: 'json' };
import { watchErrors } from './helpers';

const path = '/work/second-vision';
const { sections } = caseStudies;
const picture = project.pictures[caseStudy.cover as keyof typeof project.pictures];

const sectionLinks = (page: Page) =>
  page.getByRole('navigation', { name: caseStudies.sectionsLabel }).filter({ visible: true });

test('Skim opens the case study, and the way back leads to the same project', async ({ page }) => {
  await page.goto('/skim');
  await page
    .getByRole('button', { name: skim.projects.open })
    .filter({ hasText: project.title })
    .click();
  await page
    .getByRole('link', { name: skim.projects.caseStudy })
    .filter({ hasText: project.title })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: project.title })).toBeInViewport();

  await page.getByRole('link', { name: caseStudies.back }).first().click();
  await expect(page).toHaveURL(/\/skim#second-vision$/);
  await expect(page.getByRole('heading', { name: project.title })).toBeInViewport();
});

test('all six sections are there, in order', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(path);

  await expect(page.getByRole('heading', { level: 2 })).toHaveText(Object.values(sections));
  expect(errors).toEqual([]);
});

test('on a wide screen the panel follows the reader', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone has a bar instead');
  await page.goto(path);

  await sectionLinks(page).first().getByRole('link', { name: sections.challenges }).click();

  const { rows } = caseStudy.sections.challenges[0]!.evidence!;
  await expect(page.locator('[data-shown="true"]')).toContainText(String(rows![0]![0]));
  await expect(sectionLinks(page).last().locator('[aria-current="step"]')).toHaveText(
    sections.challenges,
  );
});

test('on a phone the bar says where you are and opens the sections', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'A wide screen has the panel instead');
  await page.goto(path);
  const bar = page.locator('[aria-expanded]').filter({ visible: true });

  await bar.click();
  await page.getByRole('link', { name: sections.outcomes }).click();

  await expect(bar).toHaveText(sections.outcomes);
  await expect(bar).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByText('6 of 6')).toBeVisible();
  await expect(page.getByRole('heading', { name: sections.outcomes })).toBeInViewport();

  await bar.click();
  await page.keyboard.press('Escape');
  await expect(bar).toHaveAttribute('aria-expanded', 'false');
  await expect(bar).toBeFocused();
});

test('a part of a picture opens as the whole picture', async ({ page }) => {
  await page.goto(`${path}#context`);
  const thumbnail = page
    .getByRole('button', { name: ui.pictures.openWhole })
    .filter({ visible: true })
    .first();

  await thumbnail.click();
  const viewer = page.getByRole('dialog', { name: picture.alt });
  await expect(viewer).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(thumbnail).toBeFocused();
});

test('the end leads to the next project and to the contact details', async ({ page }) => {
  await page.goto(path);
  await expect(page.getByRole('link', { name: caseStudies.contact })).toHaveAttribute(
    'href',
    '/skim#contact',
  );

  await page.getByRole('link', { name: caseStudies.next }).click();
  await expect(page).toHaveURL(/\/work\/sg-elections-live$/);
});

test('the page never scrolls sideways', async ({ page }) => {
  for (const width of [320, 390, 600, 899, 900, 1000, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(extra, `at ${width}px`).toBe(0);
  }
});

test('search engines find every case study', async ({ page, request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const slug of ['second-vision', 'sg-elections-live', 'sobre'])
    expect(sitemap).toContain(`/work/${slug}</loc>`);

  await page.goto(path);
  await expect(page).toHaveTitle(`${project.title} | ${site.name}`);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    new RegExp(`${path}$`),
  );
});

test('a case study that doesn’t exist is a 404', async ({ page }) => {
  const response = await page.goto('/work/nothing');
  expect(response?.status()).toBe(404);
});

test('everything can be read without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(path);
  const ownership = page.getByRole('region', { name: sections.ownership });
  await expect(
    ownership.getByText(caseStudy.sections.ownership[0]!.evidence!.parts![0]!.part),
  ).toBeVisible();
  await context.close();
});
