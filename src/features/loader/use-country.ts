'use client';

import { useEffect, useState } from 'react';
import { routes } from '@/lib/routes';

/** The visitor's country. `undefined` until there is an answer, `null` when nobody knows. */
export function useCountry() {
  const [country, setCountry] = useState<string | null>();

  useEffect(() => {
    const request = new AbortController();
    fetch(routes.country, { signal: request.signal })
      .then((response) => response.json() as Promise<{ country: string | null }>)
      .then((answer) => setCountry(answer.country))
      .catch(() => {
        if (!request.signal.aborted) setCountry(null);
      });
    return () => request.abort();
  }, []);

  return country;
}
