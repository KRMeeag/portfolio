import Link from 'next/link';
import { ui } from '@/lib/content';
import { routes } from '@/lib/routes';
import styles from './mode-switch.module.css';

export type Mode = 'skim' | 'explore';

const modes: Mode[] = ['skim', 'explore'];

/** The two versions of the site, one tap apart. It takes its colours from the page around it. */
export function ModeSwitch({ mode }: { mode: Mode }) {
  return (
    <nav aria-label={ui.modes.label} className={styles.switch}>
      {modes.map((name) => (
        <Link
          key={name}
          href={routes[name]}
          className={styles.mode}
          aria-current={name === mode ? 'page' : undefined}
        >
          {ui.modes[name]}
        </Link>
      ))}
    </nav>
  );
}
