const names = new Intl.DisplayNames('en', { type: 'region', fallback: 'none' });
const UNKNOWN = ['XX', 'ZZ'];

/** The English name for a code such as `PH`, or null when the code doesn't stand for a place. */
export function countryName(code: string | null) {
  if (!code || !/^[A-Z]{2}$/.test(code) || UNKNOWN.includes(code)) return null;
  return names.of(code)?.replace(' SAR China', '') ?? null;
}
