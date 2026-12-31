type Pointer = Pick<MouseEvent, 'clientX' | 'clientY'>;

/** Where the pointer is on an element, from -1 to 1, with (0, 0) in the middle. */
export function viewPoint(element: Element, { clientX, clientY }: Pointer) {
  const { left, top, width, height } = element.getBoundingClientRect();
  return [((clientX - left) / width) * 2 - 1, 1 - ((clientY - top) / height) * 2] as const;
}
