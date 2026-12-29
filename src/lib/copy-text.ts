/** Some browsers never answer, for example when they ask the visitor and get no reply. */
const LONGEST_WAIT = 700;

/** The old way, for pages that may not use the clipboard. */
function copyFromField(text: string) {
  const focused = document.activeElement;
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position: fixed; top: 0; opacity: 0';
  document.body.append(field);
  field.select();
  const isCopied = document.execCommand('copy');
  field.remove();
  if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  return isCopied;
}

/** Puts text on the clipboard, and tells whether that worked. */
export async function copyText(text: string) {
  try {
    await Promise.race([
      navigator.clipboard.writeText(text),
      new Promise((_, reject) => setTimeout(reject, LONGEST_WAIT)),
    ]);
    return true;
  } catch {
    try {
      return copyFromField(text);
    } catch {
      return false;
    }
  }
}
