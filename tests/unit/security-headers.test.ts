import { describe, expect, it } from 'vitest';
import { securityHeaders } from '@/lib/security-headers';

describe('securityHeaders', () => {
  it('names each header once', () => {
    const names = securityHeaders.map(({ key }) => key.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });

  it('keeps other sites from framing the pages', () => {
    expect(securityHeaders).toContainEqual({ key: 'X-Frame-Options', value: 'DENY' });
  });
});
