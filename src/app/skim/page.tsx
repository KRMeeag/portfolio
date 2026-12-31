import type { Metadata } from 'next';
import { Footer } from '@/components/footer/footer';
import { JsonLd } from '@/components/json-ld';
import { ResumeLink } from '@/components/resume/resume-link';
import { VisitStart } from '@/features/loader/visit-start';
import { ContactRail } from '@/features/skim/contact-rail';
import { Project } from '@/features/skim/project';
import { RecordList } from '@/features/skim/record-list';
import { Section } from '@/features/skim/section';
import { SkillList } from '@/features/skim/skill-list';
import { SkimHeader } from '@/features/skim/skim-header';
import { awards, career, getProjects, resume, site, skim } from '@/lib/content';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { getProfile } from '@/lib/seo/profile';

export const metadata: Metadata = pageMetadata({
  ...skim.seo,
  type: 'profile',
  path: routes.skim,
  preview: `${site.name}. ${site.jobTitle}. ${site.availability}`,
});

export default async function Page() {
  const projects = await getProjects();

  return (
    <>
      <VisitStart mode="skim" />
      <JsonLd data={getProfile(routes.skim)} />
      <SkimHeader />
      <main
        id="content"
        className="mx-auto grid max-w-336 gap-14 px-4 pt-8 pb-18 md:grid-cols-[290px_minmax(0,1fr)] md:gap-12 md:px-8 md:pt-12 md:pb-24 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-26 lg:px-12 lg:pt-16 lg:pb-30"
      >
        <ContactRail />
        <div className="grid min-w-0 gap-16 md:gap-24">
          <Section id="projects" heading={skim.projects.heading}>
            <div className="mt-5 grid gap-11 md:mt-7.5 md:gap-13">
              {projects.map((project, index) => (
                <Project key={project.slug} project={project} isFirst={index === 0} />
              ))}
            </div>
          </Section>
          <Section id="experience" heading={skim.career.heading}>
            <RecordList
              records={career.roles.map(({ title, organization, when }) => ({
                title,
                detail: organization,
                when,
              }))}
            />
          </Section>
          <Section id="skills" heading={skim.skills.heading}>
            <SkillList />
          </Section>
          <Section id="wins" heading={skim.awards.heading}>
            <RecordList
              records={awards.awards
                .slice(0, skim.awards.shown)
                .map(({ title, event, when }) => ({ title, detail: event, when }))}
            />
            <p className="mt-2.5 text-soft">
              {skim.awards.more}{' '}
              <ResumeLink pdf={resume.pdf} className="font-bold text-ink text-link">
                {skim.awards.resume}
              </ResumeLink>
              .
            </p>
          </Section>
        </div>
      </main>
      <Footer />
    </>
  );
}
