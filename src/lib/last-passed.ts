/** The last of these elements whose top is above a line, measured from the top of the screen. */
export const lastPassed = (elements: (Element | null)[], line: number) =>
  elements.findLast((element) => element && element.getBoundingClientRect().top <= line);
