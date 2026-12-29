import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PageError from '@/app/error';
import contact from '@/content/contact.json';
import errors from '@/content/errors.json';

const words = errors.notOpened;

describe('the page for when something did not open', () => {
  const html = renderToString(<PageError error={new Error('secret detail')} retry={() => {}} />);

  it('says what happened, and what to do next', () => {
    for (const line of words.heading) expect(html).toContain(line);
    expect(html).toContain(words.code);
    expect(html).toContain(words.retryHint);
    expect(html).toContain(words.retry);
    expect(html).toContain(words.home);
  });

  it('still offers every way to get in touch', () => {
    expect(html).toContain(`mailto:${contact.email}`);
    for (const { url } of contact.links) expect(html).toContain(url);
  });

  it('never shows the error itself', () => {
    expect(html).not.toContain('secret detail');
  });
});
