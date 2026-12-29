import 'server-only';
import type { z } from 'zod';
import projectsJson from '@/content/projects.json';
import { caseStudySections } from './options';
import { parseContent } from './parse';
import { schemas } from './schemas';

type Details = z.output<(typeof schemas)['project-details']>;
export type CaseStudy = z.output<(typeof schemas)['case-study']>;

export type Project = Details & { slug: string; caseStudy: CaseStudy };

function checkPictures(slug: string, details: Details, caseStudy: CaseStudy) {
  const used = [['cover', caseStudy.cover]];
  for (const name of caseStudySections) {
    caseStudy.sections[name].forEach(({ evidence }, index) => {
      if (evidence?.type === 'picture') {
        used.push([`sections.${name}[${index}].evidence.picture`, evidence.picture]);
      }
    });
  }
  const missing = used.filter(([, picture = '']) => !details.pictures[picture]);
  if (!missing.length) return;
  throw new Error(
    [
      `There is a mistake in src/content/projects/${slug}/case-study.json`,
      ...missing.map(([path, picture]) => `  ${path}: "${picture}" is not in details.json`),
    ].join('\n'),
  );
}

async function load(slug: string): Promise<Project> {
  const [{ default: detailsJson }, { default: caseStudyJson }] = await Promise.all([
    import(`../../content/projects/${slug}/details.json`),
    import(`../../content/projects/${slug}/case-study.json`),
  ]);
  const folder = `projects/${slug}`;
  const details = parseContent(`${folder}/details.json`, schemas['project-details'], detailsJson);
  const caseStudy = parseContent(`${folder}/case-study.json`, schemas['case-study'], caseStudyJson);
  checkPictures(slug, details, caseStudy);
  return { ...details, slug, caseStudy };
}

let all: Promise<Project[]> | undefined;

/** Every project, in the order of projects.json. */
export function getProjects() {
  all ??= Promise.all(
    parseContent('projects.json', schemas.projects, projectsJson).order.map(load),
  );
  return all;
}

export async function getProject(slug: string) {
  return (await getProjects()).find((project) => project.slug === slug);
}
