import { lastPassed } from '@/lib/last-passed';

/** How far down the screen a section must reach to count as the one being read. */
const readingLine = 0.4;

/**
 * The section on screen: the last one whose top has passed the reading line.
 * Only real sections count, because Skim's contact details are always in view.
 */
export function currentSection(ids: string[]) {
  const sections = ids.map((id) => document.querySelector(`section#${id}`));
  return lastPassed(sections, window.innerHeight * readingLine)?.id ?? ids[0];
}
