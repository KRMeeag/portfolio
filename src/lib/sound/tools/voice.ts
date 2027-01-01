/** Where a sound is drawn, and the second it starts. */
export type Voice = { context: BaseAudioContext; out: AudioNode; start: number };

/** The same place, `seconds` later. */
export const later = (voice: Voice, seconds: number): Voice => ({
  ...voice,
  start: voice.start + seconds,
});

export const randomBetween = (low: number, high: number) => low + Math.random() * (high - low);

/** A number close to 1, so that the same sound is never exactly the same twice. */
export const nearly = (share: number) => 1 + randomBetween(-share, share);

/** The way a pitch moves: pairs of seconds and hertz. */
export type Path = [at: number, hertz: number][];

export function follow(pitch: AudioParam, start: number, path: Path) {
  path.forEach(([at, hertz], index) => {
    if (index === 0) pitch.setValueAtTime(hertz, start);
    else pitch.exponentialRampToValueAtTime(hertz, start + at);
  });
}

/** Makes something once for each context. */
export function perContext<Made>(make: (context: BaseAudioContext) => Made) {
  const made = new WeakMap<BaseAudioContext, Made>();
  return (context: BaseAudioContext) => {
    const known = made.get(context);
    if (known !== undefined) return known;
    const fresh = make(context);
    made.set(context, fresh);
    return fresh;
  };
}
