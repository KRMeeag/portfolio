import { ExternalLink } from '@/components/external-link';
import { buttonStyles } from '@/components/button/button-styles';
import { Icon } from '@/components/icon/icon';
import { contact, explore, getProjects, projects, ui, type Project } from '@/lib/content';
import { fill } from '@/lib/fill';
import { getPicture } from '@/lib/pictures';
import { routes } from '@/lib/routes';
import { ProjectShelf, type ShelfProject } from './project-shelf';
import type { Shown } from './show-and-tell/show-and-tell';

const { heading, intro, introOnPhone, upcoming } = projects;
const upcomingId = 'upcoming';
const github = contact.links.find(({ id }) => id === 'github');

const toShelf = (project: Project, index: number, total: number): ShelfProject => ({
  id: project.slug,
  title: project.title,
  brief: project.brief,
  background: project.theme.background,
  miniMe: { ...project.miniMe, picture: getPicture(project.miniMe.picture) },
  box: {
    ...project.box,
    side: fill(explore.shelf.number, { current: index + 1, total }),
    picture: getPicture(project.box.picture),
  },
});

const toShown = ({ slug, title, theme, links, showAndTell, ...rest }: Project): Shown => ({
  id: slug,
  title,
  color: theme.color,
  background: theme.background,
  miniMe: { ...rest.miniMe, picture: getPicture(rest.miniMe.picture) },
  beats: showAndTell,
  teaser: showAndTell.teaser,
  caseStudy: routes.caseStudy(slug),
  pictures: Object.fromEntries(
    Object.entries(rest.pictures).map(([name, { src, alt }]) => [
      name,
      { ...getPicture(src), alt },
    ]),
  ),
  pictureBackground: rest.skim.pictureBackground,
  code: links.map(({ label, url }) => (
    <ExternalLink key={url} href={url}>
      {label}
      <Icon name="external" />
    </ExternalLink>
  )),
});

/** The projects as a shelf of boxes. Each one opens a window that shows and tells. */
export async function Projects() {
  const all = await getProjects();

  return (
    <ProjectShelf
      words={{ heading, intro, introOnPhone, ...explore.shelf }}
      projects={[
        ...all.map((project, index) => toShelf(project, index, all.length)),
        {
          ...upcoming,
          id: upcomingId,
          miniMe: { ...upcoming.miniMe, picture: getPicture(upcoming.miniMe.picture) },
          box: {
            ...upcoming.box,
            side: upcoming.box.label,
            picture: getPicture(upcoming.box.picture),
          },
          link: github && (
            <ExternalLink href={github.url} className={buttonStyles('light', 'small')}>
              <Icon name="github" />
              {upcoming.link}
            </ExternalLink>
          ),
        },
      ]}
      showAndTell={{
        projects: all.map(toShown),
        words: explore.showAndTell,
        pictureLabels: { open: ui.pictures.openWhole, close: ui.pictures.close },
      }}
    />
  );
}
