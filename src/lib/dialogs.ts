/** Opens a window, with the focus on its close button. */
export function showDialog(dialog: HTMLDialogElement) {
  dialog.showModal();
  dialog.querySelector<HTMLElement>('[data-close]')?.focus();
}

/** Opens a window that is already on the page. Says whether there was one. */
export function openDialog(id: string) {
  const dialog = document.getElementById(id);
  if (!(dialog instanceof HTMLDialogElement)) return false;
  showDialog(dialog);
  return true;
}

/** Whether an open window hides this part of the page. */
export function isCovered(element: Element) {
  const front = [...document.querySelectorAll('dialog[open]')].at(-1);
  return front !== undefined && !front.contains(element);
}
