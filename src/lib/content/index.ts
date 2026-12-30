import 'server-only';
import aboutJson from '@/content/about.json';
import awardsJson from '@/content/awards.json';
import careerJson from '@/content/career.json';
import caseStudiesJson from '@/content/case-studies.json';
import contactJson from '@/content/contact.json';
import errorsJson from '@/content/errors.json';
import exploreJson from '@/content/explore.json';
import heroJson from '@/content/hero.json';
import loaderJson from '@/content/loader.json';
import projectsJson from '@/content/projects.json';
import resumeJson from '@/content/resume.json';
import siteJson from '@/content/site.json';
import skillsJson from '@/content/skills.json';
import skimJson from '@/content/skim.json';
import uiJson from '@/content/ui.json';
import { parseContent } from './parse';
import { schemas } from './schemas';

export const about = parseContent('about.json', schemas.about, aboutJson);
export const awards = parseContent('awards.json', schemas.awards, awardsJson);
export const career = parseContent('career.json', schemas.career, careerJson);
export const caseStudies = parseContent(
  'case-studies.json',
  schemas['case-studies'],
  caseStudiesJson,
);
export const contact = parseContent('contact.json', schemas.contact, contactJson);
export const errors = parseContent('errors.json', schemas.errors, errorsJson);
export const explore = parseContent('explore.json', schemas.explore, exploreJson);
export const hero = parseContent('hero.json', schemas.hero, heroJson);
export const loader = parseContent('loader.json', schemas.loader, loaderJson);
export const projects = parseContent('projects.json', schemas.projects, projectsJson);
export const resume = parseContent('resume.json', schemas.resume, resumeJson);
export const site = parseContent('site.json', schemas.site, siteJson);
export const skills = parseContent('skills.json', schemas.skills, skillsJson);
export const skim = parseContent('skim.json', schemas.skim, skimJson);
export const ui = parseContent('ui.json', schemas.ui, uiJson);

export { getProject, getProjects, type CaseStudy, type Project } from './projects';
export type { Evidence } from './schemas/case-study';
export type Hero = typeof hero;
export type Loader = typeof loader;
