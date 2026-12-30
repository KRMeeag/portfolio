const FALLBACK = 'system-ui, sans-serif';

/** The page's own font, for text drawn on a canvas. */
export function displayFont(size: number, weight = 800) {
  const family = getComputedStyle(document.documentElement).getPropertyValue('--font-bricolage');
  return `${weight} ${size}px ${family ? `${family}, ` : ''}${FALLBACK}`;
}

export function monoFont(size: number) {
  return `700 ${size}px ui-monospace, Menlo, Consolas, monospace`;
}

/** Waits for the page's font, so nothing is drawn with the wrong one. */
export async function loadDisplayFont() {
  await document.fonts.load(displayFont(40)).catch(() => undefined);
}
