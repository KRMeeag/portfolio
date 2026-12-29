import { expect, it } from 'vitest';
import { getProjects } from '@/lib/content';
import { getProfile } from '@/lib/seo/profile';
import { getProjectProfile } from '@/lib/seo/project-profile';

it('names the same person as the profile page', async () => {
  const [project] = await getProjects();

  const { creator, url } = getProjectProfile(project!);

  expect(creator['@id']).toBe(getProfile('/skim').mainEntity['@id']);
  expect(url).toMatch(new RegExp(`/work/${project!.slug}$`));
});
