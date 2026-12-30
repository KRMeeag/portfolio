import { aboutSchema } from './about';
import { awardsSchema } from './awards';
import { careerSchema } from './career';
import { caseStudySchema } from './case-study';
import { contactSchema } from './contact';
import { heroSchema } from './hero';
import {
  caseStudiesSchema,
  errorsSchema,
  exploreSchema,
  loaderSchema,
  skimSchema,
  uiSchema,
} from './labels';
import { projectDetailsSchema } from './project-details';
import { projectsSchema } from './projects';
import { resumeSchema } from './resume';
import { siteSchema } from './site';
import { skillsSchema } from './skills';

/** One schema for each kind of content file, by the name of its JSON Schema. */
export const schemas = {
  about: aboutSchema,
  awards: awardsSchema,
  career: careerSchema,
  'case-studies': caseStudiesSchema,
  'case-study': caseStudySchema,
  contact: contactSchema,
  errors: errorsSchema,
  explore: exploreSchema,
  hero: heroSchema,
  loader: loaderSchema,
  'project-details': projectDetailsSchema,
  projects: projectsSchema,
  resume: resumeSchema,
  site: siteSchema,
  skills: skillsSchema,
  skim: skimSchema,
  ui: uiSchema,
};
