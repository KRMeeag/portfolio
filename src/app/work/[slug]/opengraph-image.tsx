import { notFound } from 'next/navigation';
import { drawProjectPreview } from '@/features/link-preview/project-preview';
import { getProject, getProjects } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = async () => (await getProjects()).map(({ slug }) => ({ slug }));

export default async function Image({ params }: Props) {
  const project = await getProject((await params).slug);
  if (!project) notFound();
  return drawProjectPreview(project);
}
