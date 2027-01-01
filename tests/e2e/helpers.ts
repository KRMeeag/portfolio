import { expect, type Page } from '@playwright/test';

/** What three.js says when 3D is off, as it is in most tests. The page then shows a picture. */
const NO_3D = /WebGL context/;

/** Without a graphics card, 3D keeps the page busy for many seconds. */
export const PATIENCE = 25_000;

/** Collects everything the browser complains about while the page is open. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !NO_3D.test(message.text())) errors.push(message.text());
  });
  return errors;
}

/** Lets the next pages open as if the visitor had been here before, without the loading screen. */
export const skipLoader = (page: Page) =>
  page.addInitScript(() => localStorage.setItem('returning', 'true'));

/** Waits until Skim and Explore have changed places. While Skim grows, both are on the page. */
export const changeIsOver = (page: Page) =>
  expect(page.locator('html')).not.toHaveAttribute('data-changing');
