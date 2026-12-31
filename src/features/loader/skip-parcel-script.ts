/** Set in local storage once the 3D files have been here. */
export const returningKey = 'returning';
/** Set in session storage: the version of the site that this visit began in. */
export const startKey = 'started-in';
/** Set on the page's root element while there is no need for the parcel. */
export const skipKey = 'skipsParcel';

/** Runs before the first paint, so the parcel never flashes by for someone who doesn't get it. */
export const skipParcelScript = `try{if(localStorage.getItem('${returningKey}')||sessionStorage.getItem('${startKey}')==='skim')document.documentElement.dataset.${skipKey}=''}catch{}`;
