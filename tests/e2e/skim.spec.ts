import { expect, test, type Page } from '@playwright/test';
import contact from '../../src/content/contact.json' with { type: 'json' };
import project from '../../src/content/projects/second-vision/details.json' with { type: 'json' };
import resume from '../../src/content/resume.json' with { type: 'json' };
import site from '../../src/content/site.json' with { type: 'json' };
import skim from '../../src/content/skim.json' with { type: 'json' };
import ui from '../../src/content/ui.json' with { type: 'json' };

const picture = project.pictures[project.skim.picture as keyof typeof project.pictures];

const toggleOf = (page: Page, label: string) =>
  page.getByRole('button', { name: label }).filter({ hasText: project.title });

test.beforeEach(async ({ page }) => {
  await page.goto('/skim');
});

test('a recruiter sees the name, the role and every way to get in touch', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1, name: site.name })).toBeInViewport();
  await expect(page.getByText(site.headline)).toBeInViewport();

  const rail = page.locator('#contact');
  await expect(rail.locator(`a[href="mailto:${contact.email}"]`)).toBeInViewport();
  for (const { url } of contact.links)
    await expect(rail.locator(`a[href="${url}"]`)).toBeInViewport();
  await expect(rail.getByRole('link', { name: skim.download })).toHaveAttribute('href', resume.pdf);
});

test('the details of a project open and close', async ({ page }) => {
  const toggle = toggleOf(page, skim.projects.open);
  const step = page.getByText(project.skim.steps[0]!.text);
  await expect(step).toBeHidden();

  await toggle.click();
  await expect(step).toBeVisible();

  await toggleOf(page, skim.projects.close).click();
  await expect(step).toBeHidden();
});

test('a picture opens larger, and Escape closes only the picture', async ({ page }) => {
  await toggleOf(page, skim.projects.open).click();
  const thumbnail = page.getByRole('button', { name: picture.alt });

  await thumbnail.click();
  const viewer = page.getByRole('dialog', { name: picture.alt });
  await expect(viewer.getByRole('button', { name: ui.pictures.close })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(thumbnail).toBeFocused();
  await expect(page.getByText(project.skim.steps[0]!.text)).toBeVisible();
});

test('a picture opens at once when the visitor asked for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: picture.alt }).click();
  const viewer = page.getByRole('dialog', { name: picture.alt });

  const moving = await viewer.evaluate((dialog) => dialog.getAnimations({ subtree: true }).length);

  expect(moving).toBe(0);
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
});

test('search engines get a title, a description and the profile', async ({ page }) => {
  await expect(page).toHaveTitle(`${skim.seo.title} | ${site.name}`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    skim.seo.description,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/skim$/);

  const profile = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(profile ?? '')).toMatchObject({ '@type': 'ProfilePage' });
});

test('robots.txt points to a sitemap that lists the page', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toMatch(/Sitemap: .+\/sitemap\.xml/);
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/skim</loc>');
});
