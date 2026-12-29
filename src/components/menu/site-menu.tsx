import { getProjects, resume, ui } from '@/lib/content';
import { routes, type Mode } from '@/lib/routes';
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
          ? { label: ui.modes.toExplore, href: routes.explore }
          : { label: ui.modes.toSkim, href: routes.skim }
      }
    />
  );
}
