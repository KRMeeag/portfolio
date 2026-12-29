import { describe, expect, it } from 'vitest';
import { getSiteUrl } from '@/lib/seo/site-url';

describe('getSiteUrl', () => {
  it('uses SITE_URL first', () => {
    const env = { SITE_URL: 'https://example.com', VERCEL_PROJECT_PRODUCTION_URL: 'site.example' };

    expect(getSiteUrl(env).href).toBe('https://example.com/');
  });

  it('uses the production address on Vercel', () => {
    expect(getSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'site.example' }).href).toBe(
      'https://site.example/',
    );
  });

  it('falls back to this computer', () => {
    expect(getSiteUrl({}).hostname).toBe('localhost');
  });
});
