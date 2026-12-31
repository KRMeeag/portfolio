import { playSound } from './sound/sound';
import type { SoundName } from './sound/sounds';

/** Opens a window, with the focus on its close button. */
export function showDialog(dialog: HTMLDialogElement, sound: SoundName) {
  dialog.showModal();
  playSound(sound);
  dialog.addEventListener('close', () => playSound('close'), { once: true });
  dialog.querySelector<HTMLElement>('[data-close]')?.focus();
}

/** Opens a window that is already on the page. Says whether there was one. */
export function openDialog(id: string, sound: SoundName) {
  const dialog = document.getElementById(id);
  if (!(dialog instanceof HTMLDialogElement)) return false;
  showDialog(dialog, sound);
  return true;
}

/** Whether an open window hides this part of the page, or Skim is growing over it. */
export function isCovered(element: Element) {
  if (element.closest('[inert]')) return true;
  const front = [...document.querySelectorAll('dialog[open]')].at(-1);
  return front !== undefined && !front.contains(element);
}
