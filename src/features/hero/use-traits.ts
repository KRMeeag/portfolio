'use client';

import { useCallback, useState } from 'react';

type Traits = {
  count: number;
  /** Called with the new trait. */
  onChange: (index: number) => void;
};

/** Which line is on, which one just left, and whether the visitor has been through them already. */
export function useTraits({ count, onChange }: Traits) {
  const [{ current, previous }, setTraits] = useState<{ current: number; previous?: number }>({
    current: 0,
  });

  const go = useCallback(
    (index: number) => {
      const next = index % count;
      if (next === current) return;
      setTraits({ current: next, previous: current });
      onChange(next);
    },
    [count, current, onChange],
  );

  return { current, previous, go };
}
