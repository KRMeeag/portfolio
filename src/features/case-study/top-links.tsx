import { HomeLink } from '@/components/home-link/home-link';
import { Icon } from '@/components/icon/icon';
import { ResumeLink } from '@/components/resume/resume-link';
import { caseStudies, resume, ui } from '@/lib/content';

type Props = { project: string; className?: string };

export function TopLinks({ project, className = '' }: Props) {
  return (
    <div
      className={`flex min-h-14 items-center justify-between gap-5 font-bold md:min-h-18 md:text-base ${className}`}
    >
      <HomeLink part={project} className="group flex min-h-11 items-center gap-2.25">
        <Icon
          name="arrow"
          size={18}
          className="rotate-180 transition-transform duration-250 ease-glide group-hover:-translate-x-1"
        />
        {caseStudies.back}
      </HomeLink>
      <ResumeLink pdf={resume.pdf} className="flex min-h-11 items-center text-link">
        {ui.resume.label}
      </ResumeLink>
    </div>
  );
}
