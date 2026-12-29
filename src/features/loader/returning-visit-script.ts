export const returningKey = 'returning';

/** Runs before the first paint, so a returning visitor never sees the loading screen flash by. */
export const returningVisitScript = `try{if(localStorage.getItem('${returningKey}'))document.documentElement.dataset.${returningKey}=''}catch{}`;
