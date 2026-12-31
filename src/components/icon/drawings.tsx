import type { ReactNode } from 'react';
import { logoPaths } from '@/lib/logo-paths';

type Drawing = { shapes: ReactNode; filled?: boolean };

const drawing = (shapes: ReactNode, filled = false): Drawing => ({ shapes, filled });

/** Every icon, drawn on a 24 by 24 grid. Lines follow the text colour. */
export const drawings = {
  arrow: drawing(<path d="M5 12h14M13 6l6 6-6 6" />),
  down: drawing(<path d="M12 5v14M6 13l6 6 6-6" />),
  check: drawing(<path d="M5 12.5l4.5 4.5L19 7.5" />),
  chevron: drawing(<path d="M6 9l6 6 6-6" />),
  close: drawing(<path d="M5 5l14 14M19 5L5 19" />),
  copy: drawing(
    <path d="M11 8h6a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3zM16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />,
  ),
  download: drawing(<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />),
  expand: drawing(<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />),
  external: drawing(<path d="M8 5h11v11M19 5L6 18" />),
  reload: drawing(<path d="M20 12a8 8 0 1 1-2.6-5.9M20.5 3v5h-5" />),
  email: drawing(
    <path
      fillRule="evenodd"
      d="M2 5h20v14H2V5zm2 2v10h16V7H4zm0 .6l8 5.4 8-5.4v2.4l-8 5.4-8-5.4V7.6z"
    />,
    true,
  ),
  envelope: drawing(<path d={logoPaths.envelope} />, true),
  github: drawing(<path d={logoPaths.github} />, true),
  linkedin: drawing(<path d={logoPaths.linkedin} />, true),
};

export type IconName = keyof typeof drawings;
