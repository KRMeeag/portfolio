import 'server-only';
import { embedPicture } from './files';
import { drawLinkPreview, type LinkPreview } from './link-preview';

type Props = Omit<LinkPreview, 'children'> & { picture: { src: string; width: number } };

/** The mini-me beside the words, cut off at the waist by the edge. */
export const drawFigurePreview = async ({ picture, ...words }: Props) =>
  drawLinkPreview({
    ...words,
    children: (
      <img
        src={await embedPicture(picture.src, picture.width)}
        width={picture.width}
        alt=""
        style={{ position: 'absolute', right: 0, top: 48 }}
      />
    ),
  });
