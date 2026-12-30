import type { Page } from '@playwright/test';

/** What three.js says when 3D is off, as it is in most tests. The page then shows a picture. */
const NO_3D = /WebGL context/;

/** Collects everything the browser complains about while the page is open. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !NO_3D.test(message.text())) errors.push(message.text());
  });
  return errors;
}
