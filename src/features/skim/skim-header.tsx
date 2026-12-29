import { Header } from '@/components/header/header';
import { ResumeLink } from '@/components/resume/resume-link';
import { SiteControls } from '@/components/site-controls';
import { Tip } from '@/components/tip/tip';
import { getTip } from '@/components/tip/tip-content';
import { resume, site, ui } from '@/lib/content';

const TIP_DELAY = 1400;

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
      <SiteControls mode="skim">
        <Tip {...getTip('skim')} delay={TIP_DELAY} />
      </SiteControls>
    </Header>
  );
}
