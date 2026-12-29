import { ZoomablePicture } from '@/components/picture-viewer/zoomable-picture';
import { ui, type Evidence as Content, type Project } from '@/lib/content';
import { getPicture } from '@/lib/pictures';
import { Evidence } from './evidence/evidence';
import styles from './figure.module.css';

type Props = { evidence: Content; project: Pick<Project, 'pictures' | 'skim'> };

/**
 * The evidence, in the text. On a wide screen the panel beside the text shows it instead,
 * but the drawings stay here for screen readers, next to the words they belong to.
 */
export function Figure({ evidence, project }: Props) {
  if (evidence.type !== 'picture') {
    return (
      <div className={styles.drawing}>
        <Evidence evidence={evidence} />
      </div>
    );
  }

  const { src, alt } = project.pictures[evidence.picture]!;
  const { zoom } = evidence.phoneFocus;

  return (
    <div className={styles.picture}>
      <ZoomablePicture
        picture={getPicture(src)}
        alt={alt}
        background={project.skim.pictureBackground}
        edge
        sizes={`${Math.round(zoom * 90)}vw`}
        focus={evidence.phoneFocus}
        labels={{ open: ui.pictures.openWhole, close: ui.pictures.close }}
      />
    </div>
  );
}
