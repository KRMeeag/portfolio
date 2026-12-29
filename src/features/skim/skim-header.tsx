import { Header } from '@/components/header/header';
import { SiteMenu } from '@/components/menu/site-menu';
import { ResumeLink } from '@/components/resume/resume-link';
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
      <SiteMenu mode="skim" />
    </Header>
  );
}
