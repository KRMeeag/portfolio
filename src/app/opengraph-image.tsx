import { drawFigurePreview } from '@/features/link-preview/figure-preview';
import { hero, site } from '@/lib/content';

const first = hero.traits[0]!;

export default function Image() {
  return drawFigurePreview({
    title: first.line,
    text: site.headline,
    colors: first.theme,
    picture: { src: hero.picture, width: 640 },
  });
}
