import type { Metadata } from 'next';
import { Footer } from '@/components/footer/footer';
import { InlineScript } from '@/components/inline-script';
import { JsonLd } from '@/components/json-ld';
import { About } from '@/features/about/about';
import { Awards } from '@/features/awards/awards';
import { Career } from '@/features/career/career';
import { Contact } from '@/features/contact/contact';
import { Hero } from '@/features/hero/hero';
import { HeroHeader } from '@/features/hero/hero-header';
import { skipParcelScript } from '@/features/loader/skip-parcel-script';
import { VisitStart } from '@/features/loader/visit-start';
import { Projects } from '@/features/projects/projects';
import { Skills } from '@/features/skills/skills';
import { explore, hero, loader, resume, site, ui } from '@/lib/content';
import { getModelBytes } from '@/lib/model-sizes';
import { getPicture } from '@/lib/pictures';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { getProfile } from '@/lib/seo/profile';

export const metadata: Metadata = pageMetadata({
  ...explore.seo,
  type: 'profile',
  path: routes.explore,
});

const { city, region, country } = site.location;
const { picture, links, ...words } = hero;
const bytes = getModelBytes(hero.traits[0]!);

export default function Page() {
  return (
    <>
      <InlineScript code={skipParcelScript} />
      <VisitStart mode="explore" />
      <JsonLd data={getProfile(routes.explore)} />
      <main id="content">
        <Hero
          words={words}
          picture={getPicture(picture)}
          links={{
            contact: { label: links.contact, href: '#contact' },
            work: { label: links.work, href: '#work' },
            resume: { label: ui.resume.label, href: resume.pdf },
          }}
          loader={{
            words: loader,
            picture: getPicture(loader.picture),
            sender: { name: site.name, place: `${city}, ${region}, ${country}` },
            megabytes: bytes / 1_000_000,
          }}
          bytes={bytes}
        >
          <HeroHeader />
        </Hero>
        <About />
        <Projects />
        <Skills />
        <Career />
        <Awards />
        <Contact />
      </main>
      <Footer tone="dark" />
    </>
  );
}
