import { Header } from '@/components/header/header';
import { ResumeLink } from '@/components/resume/resume-link';
import { SiteControls } from '@/components/site-controls';
import { SoundButton } from '@/components/sound/sound-button';
import { getTip } from '@/components/tip/tip-content';
import { resume, site, ui } from '@/lib/content';
import { FloatingControls } from './floating-controls';
import styles from './hero.module.css';
import { HeroTip } from './hero-tip';

/** The name and the résumé scroll away with the hero. The switch and the menu stay. */
export function HeroHeader() {
  return (
    <div data-arrives>
      <Header name={site.name} home="#top" className={styles.header}>
        <ResumeLink
          pdf={resume.pdf}
          className="flex min-h-11 items-center text-base font-semibold text-link max-md:hidden"
        >
          {ui.resume.label}
        </ResumeLink>
      </Header>
      <FloatingControls>
        <SiteControls mode="explore">
          <HeroTip {...getTip('explore')} />
        </SiteControls>
      </FloatingControls>
      <SoundButton labels={ui.sound} className="absolute right-4 bottom-4 z-4 md:hidden" />
    </div>
  );
}
