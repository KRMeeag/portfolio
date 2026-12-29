import { Header } from '@/components/header/header';
import { ResumeLink } from '@/components/resume/resume-link';
import { SiteControls } from '@/components/site-controls';
import { resume, site, ui } from '@/lib/content';

export function SkimHeader() {
  return (
    <Header
      name={site.name}
      home="#top"
      className="sticky top-0 z-30 border-b-[1.5px] border-line bg-cream text-ink"
    >
      <ResumeLink
        pdf={resume.pdf}
        className="flex min-h-11 items-center text-base font-semibold text-link max-md:hidden"
      >
        {ui.resume.label}
      </ResumeLink>
      <SiteControls mode="skim" />
    </Header>
  );
}
