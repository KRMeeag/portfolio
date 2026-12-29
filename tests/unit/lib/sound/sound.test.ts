import { beforeEach, expect, it, vi } from 'vitest';

const play = vi.fn(async () => true);
vi.mock('@/lib/sound/player', () => ({ play }));

const saved = new Map<string, string>();
const storage = {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => saved.set(key, value),
};

/** Opens a page: the module starts again, and only the storage is still there. */
const openPage = async () => {
  vi.resetModules();
  const sound = await import('@/lib/sound/sound');
  const heard = async () => {
    await vi.dynamicImportSettled();
    const names = play.mock.calls.map(([name]: unknown[]) => name);
    play.mockClear();
    return names;
  };
  return { ...sound, heard };
};

beforeEach(() => {
  saved.clear();
  play.mockClear();
  vi.stubGlobal('localStorage', storage);
});

it('is off until the visitor turns it on', async () => {
  const { isSoundOn, playSound, unmute, setSound, heard } = await openPage();
  unmute();
  playSound('tap');
  expect(isSoundOn()).toBe(false);
  expect(await heard()).toEqual([]);

  setSound(true);
  expect(await heard()).toEqual(['on']);
  playSound('tap');
  expect(await heard()).toEqual(['tap']);
});

it('remembers the choice, and says goodbye when it is turned off', async () => {
  const first = await openPage();
  first.setSound(true);
  await first.heard();

  const second = await openPage();
  expect(second.isSoundOn()).toBe(true);
  second.setSound(false);
  expect(await second.heard()).toEqual(['off']);
  expect((await openPage()).isSoundOn()).toBe(false);
});

it('is silent on a page without sound, except for the switch between the versions', async () => {
  saved.set('sound', 'on');
  const { playSound, unmute, heard } = await openPage();
  playSound('tap');
  playSound('skim', { always: true });
  expect(await heard()).toEqual(['skim']);

  const mute = unmute();
  playSound('tap');
  expect(await heard()).toEqual(['tap']);
  mute();
  playSound('tap');
  expect(await heard()).toEqual([]);
});

it('works without storage', async () => {
  vi.stubGlobal('localStorage', undefined);
  const { isSoundOn, setSound, heard } = await openPage();
  expect(isSoundOn()).toBe(false);
  setSound(true);
  expect(isSoundOn()).toBe(true);
  expect(await heard()).toEqual(['on']);
});

it('tells the page only about sounds that are heard', async () => {
  saved.set('sound', 'on');
  const { playSound, watchSounds, heard } = await openPage();
  const watch = vi.fn();
  const stop = watchSounds(watch);
  playSound('skim', { always: true });
  await heard();
  await vi.waitFor(() => expect(watch).toHaveBeenCalledOnce());

  play.mockResolvedValueOnce(false);
  playSound('skim', { always: true });
  await heard();
  stop();
  playSound('skim', { always: true });
  await heard();
  expect(watch).toHaveBeenCalledOnce();
});
