import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/json-ld';
import { CaseStudy } from '@/features/case-study/case-study';
import { getProject, getProjects } from '@/lib/content';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/page-metadata';
import { getProjectProfile } from '@/lib/seo/project-profile';

type Props = PageProps<'/work/[slug]'>;

/** Any other name is a 404. */
export const dynamicParams = false;

export const generateStaticParams = async () => (await getProjects()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  return pageMetadata({
    type: 'article',
    title: project.title,
    description: project.caseStudy.lead,
    path: routes.caseStudy(slug),
    preview: `${project.title}. ${project.skim.line}`,
  });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((project) => project.slug === slug);
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  if (!project || !next) notFound();

  return (
    <>
      <JsonLd data={getProjectProfile(project)} />
      <CaseStudy project={project} next={next} />
    </>
  );
}
