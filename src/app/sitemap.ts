import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/content';
import { routes } from '@/lib/routes';
import { absoluteUrl } from '@/lib/seo/site-url';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const paths = [
    routes.explore,
    routes.skim,
    ...projects.map(({ slug }) => routes.caseStudy(slug)),
  ];
  return paths.map((path) => ({ url: absoluteUrl(path) }));
}
