import { playSound } from './sound/sound';
import type { SoundName } from './sound/sounds';

/**
 * Puts a window in front, with the focus on its close button. Only someone who came here with the
 * keyboard sees that focus: Safari would also mark the button after a click or a tap.
 */
export function showInFront(dialog: HTMLDialogElement) {
  const usesKeyboard = document.activeElement?.matches(':focus-visible') ?? false;
  dialog.showModal();
  const button = dialog.querySelector<HTMLElement>('[data-close]');
  // The browser may have chosen this button already. Then its mark only goes away with the focus.
  if (!usesKeyboard) button?.blur();
  button?.focus({ focusVisible: usesKeyboard });
}

/** The same, with its sounds. */
export function showDialog(dialog: HTMLDialogElement, sound: SoundName) {
  showInFront(dialog);
  playSound(sound);
  dialog.addEventListener('close', () => playSound('close'), { once: true });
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
