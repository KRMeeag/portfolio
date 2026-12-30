import type { CaseStudy } from '@/lib/content';
import { caseStudySections, type CaseStudySection } from '@/lib/content/options';

type Part = CaseStudy['sections'][CaseStudySection][number];

/** One stop on the way down the page. A section has one or more of them. */
export type Block = { id: string; part: Part };

/** Where a block is, for the parts of the page that follow the reader. */
export type Stop = { id: string; section: CaseStudySection };

/** The blocks of one section. The first one has the section's own name, so links to it stay short. */
export const getBlocks = (caseStudy: CaseStudy, section: CaseStudySection): Block[] =>
  caseStudy.sections[section].map((part, index) => ({
    id: index ? `${section}-${index + 1}` : section,
    part,
  }));

export const getStops = (caseStudy: CaseStudy): Stop[] =>
  caseStudySections.flatMap((section) =>
    getBlocks(caseStudy, section).map(({ id }) => ({ id, section })),
  );
