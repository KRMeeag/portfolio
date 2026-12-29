/**
 * The public address of the site. SITE_URL wins; on Vercel the production address is known;
 * on your own computer it is localhost. It is never guessed.
 */
export function getSiteUrl(env: Record<string, string | undefined> = process.env) {
  if (env.SITE_URL) return new URL(env.SITE_URL);
  if (env.VERCEL_PROJECT_PRODUCTION_URL)
    return new URL(`https://${env.VERCEL_PROJECT_PRODUCTION_URL}`);
  return new URL('http://localhost:3000');
}

export const absoluteUrl = (path: string) => new URL(path, getSiteUrl()).href;
