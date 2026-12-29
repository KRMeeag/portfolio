/** The size that LinkedIn, Messenger, Slack and the others ask for. */
export const previewSize = { width: 1200, height: 630 };

/** The picture is drawn by `opengraph-image.tsx`, in the same folder as the page. */
export const previewAddress = (path: string) => `${path.replace(/\/$/, '')}/opengraph-image`;
