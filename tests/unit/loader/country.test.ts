import { describe, expect, it } from 'vitest';
import { GET } from '@/app/api/country/route';
import { countryName } from '@/lib/country';

describe('the country on the label', () => {
  it.each([
    ['PH', 'Philippines'],
    ['HK', 'Hong Kong'],
    ['US', 'United States'],
  ])('%s is %s', (code, name) => {
    expect(countryName(code)).toBe(name);
  });

  it.each([null, '', 'ZZ', 'XX', 'T1', 'ph', 'PHL'])('%s is not a country', (code) => {
    expect(countryName(code)).toBeNull();
  });

  it('comes from the request, and only the visitor’s own browser keeps it', async () => {
    const request = new Request('http://localhost', { headers: { 'x-vercel-ip-country': 'JP' } });

    const response = GET(request);

    expect(await response.json()).toEqual({ country: 'Japan' });
    expect(response.headers.get('Cache-Control')).toContain('private');
  });
});
