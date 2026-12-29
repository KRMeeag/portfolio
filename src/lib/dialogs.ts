/** Opens a window that is already on the page. Says whether there was one. */
export function openDialog(id: string) {
  const dialog = document.getElementById(id);
  if (!(dialog instanceof HTMLDialogElement)) return false;
  dialog.showModal();
  dialog.querySelector<HTMLElement>('[data-close]')?.focus();
  return true;
}
