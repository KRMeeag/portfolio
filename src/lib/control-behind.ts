type Press = Pick<MouseEvent, 'clientX' | 'clientY'>;

/** The link or button at a point of the page that `cover` is in front of, in the same section. */
export function controlBehind(cover: Element, { clientX, clientY }: Press) {
  const around = cover.closest('dialog, section');
  return document
    .elementsFromPoint(clientX, clientY)
    .map((element) => element.closest<HTMLElement>('a[href], button'))
    .find((control) => control && around?.contains(control));
}
