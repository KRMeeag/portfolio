import { SectionHeading } from '@/components/section-heading';
import { awards, explore, getProjects, ui } from '@/lib/content';
import { fill } from '@/lib/fill';
import { getPicture } from '@/lib/pictures';
import { routes } from '@/lib/routes';
import { TrophyShelf } from './trophy-shelf';

const { theme, heading, intro, awards: all } = awards;

/** A shelf with every award. Each one opens the story behind it. */
export async function Awards() {
  const titles = new Map((await getProjects()).map(({ slug, title }) => [slug, title]));

  return (
    <TrophyShelf
      theme={theme}
      labels={explore.awards}
      pictureLabels={{ open: ui.pictures.open, close: ui.pictures.close }}
      awards={all.map(({ story: { project, pictures, ...story }, model, ...award }) => ({
        ...award,
        ...story,
        model: { ...model, picture: getPicture(model.picture) },
        pictures: pictures.map(({ src, alt }) => ({ ...getPicture(src), alt })),
        caseStudy: project
          ? {
              href: routes.caseStudy(project),
              label: fill(explore.awards.caseStudy, { title: titles.get(project) ?? '' }),
            }
          : undefined,
      }))}
    >
      <SectionHeading
        id="wins-heading"
        heading={heading}
        intro={intro}
        className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3"
        introClassName="mb-1.5 max-w-[34ch]"
      />
    </TrophyShelf>
  );
}
