/** Tells where an element is on the screen, each time that changes. Returns a way to stop. */
export function watchVisibility(
  element: Element,
  onChange: (now: IntersectionObserverEntry) => void,
  options?: IntersectionObserverInit,
) {
  const observer = new IntersectionObserver((entries) => {
    // A busy browser reports several changes at once. Only the last one is still true.
    const now = entries.at(-1);
    if (now) onChange(now);
  }, options);
  observer.observe(element);
  return () => observer.disconnect();
}
