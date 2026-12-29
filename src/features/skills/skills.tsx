import { SectionHeading } from '@/components/section-heading';
import { explore, hero, skills } from '@/lib/content';
import { SkillGroups } from './skill-groups';

const { heading, intro, groups } = skills;

/** The skills by group, around a coin with the logo of the one the visitor points at. */
export function Skills() {
  return (
    <SkillGroups groups={groups} labels={explore.skills} screens={hero.screens}>
      <SectionHeading
        id="skills-heading"
        heading={heading}
        intro={intro}
        introClassName="mt-3.5 max-w-[40ch] text-(--soft)"
      />
    </SkillGroups>
  );
}
