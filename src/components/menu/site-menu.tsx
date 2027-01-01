import { SoundRow } from '@/components/sound/sound-row';
import { getProjects, resume, ui } from '@/lib/content';
import type { Mode } from '@/lib/routes';
import { Menu } from './menu';

/** The menu of the page you are in, with its sections and projects. */
export async function SiteMenu({ mode }: { mode: Mode }) {
  const projects = (await getProjects()).map(({ slug, title }) => ({
    label: title,
    href: `#${slug}`,
  }));

  return (
    <Menu
      labels={{
        button: ui.menu.label,
        navigation: ui.menu.navigation,
        resume: ui.menu.resume,
      }}
      sections={ui.menu[mode].map(({ target, label, color, listsProjects }) => ({
        id: target,
        label,
        color,
        pages: listsProjects ? projects : [],
      }))}
      resume={resume.pdf}
      other={
        mode === 'skim'
          ? { label: ui.modes.toExplore, mode: 'explore' }
          : { label: ui.modes.toSkim, mode: 'skim' }
      }
    >
      {mode === 'explore' && <SoundRow label={ui.sound.label} />}
    </Menu>
  );
}
