import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { JsonLd } from '@/components/json-ld';
import { contact, site } from '@/lib/content';
import { getProfile } from '@/lib/seo/profile';

describe('the profile for search engines', () => {
  const { url, mainEntity } = getProfile('/skim');

  it('names the owner and links their profiles', () => {
    expect(mainEntity.name).toBe(site.name);
    expect(mainEntity.sameAs).toEqual(contact.links.map((link) => link.url));
  });

  it('uses whole addresses', () => {
    expect(url).toMatch(/^https?:\/\/.+\/skim$/);
  });
});

describe('JsonLd', () => {
  it('never lets a text close the script', () => {
    const html = renderToString(<JsonLd data={{ name: '</script><b>hi</b>' }} />);

    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(html).not.toContain('<b>');
  });
});
