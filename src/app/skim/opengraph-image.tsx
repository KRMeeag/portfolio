import { drawFigurePreview } from '@/features/link-preview/figure-preview';
import { readToken } from '@/features/link-preview/files';
import { site, skim } from '@/lib/content';

/** Not next to its page: inside a group, like (home), Next.js adds a code to the address. */
export default async function Image() {
  return drawFigurePreview({
    title: site.jobTitle,
    text: site.availability,
    colors: { background: await readToken('cream'), ink: await readToken('ink') },
    picture: { src: skim.seo.picture, width: 480 },
  });
}
