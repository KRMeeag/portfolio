import { Icon } from '@/components/icon/icon';
import { SectionHeading } from '@/components/section-heading';
import { career, explore } from '@/lib/content';
import { CareerStack } from './career-stack';

const { background, heading, intro, next, roles } = career;

/** The roles, newest first, beside a tower with a block for each one. */
export function Career() {
  return (
    <CareerStack
      background={background}
      roles={roles}
      next={{
        ...next,
        action: (
          <a
            href="#contact"
            className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-bold text-link"
          >
            {next.link}
            <Icon name="down" size={14} />
          </a>
        ),
      }}
      label={explore.career.tower}
    >
      <SectionHeading
        id="experience-heading"
        heading={heading}
        intro={intro}
        introClassName="mt-4 max-w-[38ch] text-prose"
      />
    </CareerStack>
  );
}
