import { describe, expect, it } from 'vitest';
import { getBlocks, getStops } from '@/features/case-study/blocks';
import { getProjects } from '@/lib/content';
import { caseStudySections } from '@/lib/content/options';

const projects = await getProjects();

describe.each(projects)('the case study of $title', ({ caseStudy }) => {
  const stops = getStops(caseStudy);

  it('starts every section at the section’s own name, in the usual order', () => {
    const starts = caseStudySections.map((section) => getBlocks(caseStudy, section)[0]?.id);

    expect(starts).toEqual([...caseStudySections]);
    expect([...new Set(stops.map(({ section }) => section))]).toEqual([...caseStudySections]);
  });

  it('gives every stop its own address', () => {
    expect(new Set(stops.map(({ id }) => id)).size).toBe(stops.length);
  });

  it('has something to show from the first stop', () => {
    expect(getBlocks(caseStudy, 'context')[0]?.part.evidence).toBeDefined();
  });
});
