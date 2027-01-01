import { Footer } from '@/components/footer/footer';
import { ResumeLink } from '@/components/resume/resume-link';
import { awards, career, getProjects, resume, skim } from '@/lib/content';
import { ContactRail } from './contact-rail';
import { Project } from './project';
import { RecordList } from './record-list';
import { Section } from './section';
import { SkillList } from './skill-list';
import { SkimHeader } from './skim-header';

/** The quiet version of the site: everything a recruiter looks for, on one page. */
export async function Skim() {
  const projects = await getProjects();

  return (
    <>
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
