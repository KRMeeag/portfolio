import { countryName } from '@/lib/country';

/** Vercel adds this to every request. Elsewhere it is missing, and the label says so in a nice way. */
const COUNTRY_HEADER = 'x-vercel-ip-country';

/** Only the country, only for the loading screen's label. Nothing is stored. */
export function GET(request: Request) {
  return Response.json(
    { country: countryName(request.headers.get(COUNTRY_HEADER)) },
    { headers: { 'Cache-Control': 'private, max-age=3600' } },
  );
}
