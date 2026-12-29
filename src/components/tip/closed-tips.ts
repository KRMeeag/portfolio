const keyOf = (tip: string) => `closed-tip-${tip}`;

export function hasClosedTip(tip: string) {
  try {
    return sessionStorage.getItem(keyOf(tip)) !== null;
  } catch {
    return false;
  }
}

/** For this visit only. */
export function rememberClosedTip(tip: string) {
  try {
    sessionStorage.setItem(keyOf(tip), 'true');
  } catch {
    // Storage is off: the tip may come back on the next page.
  }
}
