/** Set in local storage once the 3D files have been here. */
export const returningKey = 'returning';
/** Set on the page's root element while there is no need for the parcel. */
export const skipKey = 'skipsParcel';

/** Runs before the first paint, so a returning visitor never sees the parcel flash by. */
export const skipParcelScript = `try{if(localStorage.getItem('${returningKey}'))document.documentElement.dataset.${skipKey}=''}catch{}`;
