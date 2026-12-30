import { afterEach, describe, expect, it, vi } from 'vitest';
import { download, receivedBytes } from '@/lib/download';

afterEach(() => vi.unstubAllGlobals());

const answer = (text: string, status = 200) =>
  vi.fn(() => Promise.resolve(new Response(text, { status })));

describe('downloads', () => {
  it('fetches a file once, and counts its bytes', async () => {
    const fetch = answer('12345');
    vi.stubGlobal('fetch', fetch);

    const [first, second] = await Promise.all([download('/once'), download('/once')]);

    expect(fetch).toHaveBeenCalledOnce();
    expect(first).toBe(second);
    expect(first.byteLength).toBe(5);
    expect(receivedBytes(['/once', '/never-asked'])).toBe(5);
  });

  it('can try again after a failure', async () => {
    vi.stubGlobal('fetch', answer('', 500));
    await expect(download('/flaky')).rejects.toThrow('500');

    vi.stubGlobal('fetch', answer('ok'));
    expect((await download('/flaky')).byteLength).toBe(2);
  });

  it('gives up when nothing arrives', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );

    const waiting = expect(download('/silent')).rejects.toThrow('Nothing arrived');
    await vi.advanceTimersByTimeAsync(20_000);
    await waiting;
    vi.useRealTimers();
  });
});
