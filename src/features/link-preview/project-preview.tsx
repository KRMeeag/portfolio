import 'server-only';
import type { Project } from '@/lib/content';
import { embedPicture, readToken } from './files';
import { drawLinkPreview } from './link-preview';

/** The cover of a case study, with the box that the project comes out of. */
export async function drawProjectPreview({
  title,
  theme,
  skim,
  box,
  caseStudy,
  pictures,
}: Project) {
  const cover = pictures[caseStudy.cover];
  if (!cover) throw new Error(`${title} has no picture called ${caseStudy.cover}.`);

  return drawLinkPreview({
    title,
    text: skim.line,
    colors: { background: theme.color, ink: theme.ink },
    children: (
      <div style={{ position: 'absolute', left: 640, top: 130, display: 'flex' }}>
        <img
          src={await embedPicture(cover.src, 620)}
          width={620}
          height={388}
          alt=""
          style={{
            border: `10px solid ${await readToken('cream')}`,
            borderRadius: 32,
            objectFit: 'cover',
          }}
        />
        <img
          src={await embedPicture(box.picture, 150)}
          width={150}
          alt=""
          style={{ position: 'absolute', left: -56, top: 268 }}
        />
      </div>
    ),
  });
}
