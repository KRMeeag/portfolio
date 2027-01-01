import type { play } from './player';
import type { SoundName, SoundOptions } from './sounds';

const key = 'sound';
let isOn: boolean | undefined;
let audience = 0;
let requests = 0;
let player: Promise<{ play: typeof play }> | undefined;
const listeners = new Set<() => void>();
const watchers = new Set<() => void>();

/** Off, until the visitor turns it on. The browser remembers it. */
export function isSoundOn() {
  if (isOn === undefined) {
    try {
      isOn = localStorage.getItem(key) === 'on';
    } catch {
      isOn = false;
    }
  }
  return isOn;
}

/** Nothing about sound loads before the visitor has turned it on. */
export function loadPlayer() {
  player ??= import('./player');
  player.catch(() => (player = undefined));
  return player;
}

type PlayOptions = SoundOptions & {
  /** Also where the page is silent, such as on Skim. */
  always?: boolean;
};

/** Plays a sound, if the visitor wants sound and this page has it. */
export function playSound(name: SoundName, { always = false, ...options }: PlayOptions = {}) {
  if (!isSoundOn() || !(always || audience > 0)) return;
  requests += 1;
  const asked = performance.now();
  loadPlayer()
    .then((loaded) => loaded.play(name, options, asked))
    .then((isHeard) => isHeard && watchers.forEach((watch) => watch()))
    .catch(() => {});
}

/** How many sounds were asked for. Tells whether a press already had one of its own. */
export const countRequests = () => requests;

export function setSound(value: boolean) {
  if (!value) playSound('off', { always: true });
  isOn = value;
  // The first time, its code has to load first. This sound is worth the wait.
  if (value)
    loadPlayer().then(
      () => playSound('on', { always: true }),
      () => {},
    );
  try {
    localStorage.setItem(key, value ? 'on' : 'off');
  } catch {
    // Storage is off. It stays this way until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

/** Lets this page be heard. Returns a function that makes it silent again. */
export function unmute() {
  audience += 1;
  return () => {
    audience -= 1;
  };
}

export function subscribeToSwitch(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Calls back each time something is heard. */
export function watchSounds(watch: () => void) {
  watchers.add(watch);
  return () => {
    watchers.delete(watch);
  };
}
