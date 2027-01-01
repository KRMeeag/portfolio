import { ModeLink } from '@/components/mode-change/mode-link';
import { ui } from '@/lib/content';
import type { Mode } from '@/lib/routes';
import styles from './mode-switch.module.css';

const modes: Mode[] = ['skim', 'explore'];

/** The two versions of the site, one tap apart. It takes its colours from the page around it. */
export function ModeSwitch({ mode }: { mode: Mode }) {
  return (
    <nav aria-label={ui.modes.label} className={styles.switch} data-mode-switch>
      {modes.map((name) => (
        <ModeLink
          key={name}
          to={name}
          className={styles.mode}
          aria-current={name === mode ? 'page' : undefined}
        >
          {ui.modes[name]}
        </ModeLink>
      ))}
    </nav>
  );
}
