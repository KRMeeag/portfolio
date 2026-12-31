import { LoadingPicture } from '@/components/skeleton/loading-picture';
import { resume, ui } from '@/lib/content';
import { getPicture } from '@/lib/pictures';
import { ResumeDialog } from './resume-dialog';
import styles from './resume.module.css';

/** The résumé as a window over the page. It loads its picture only when it opens. */
export function ResumeViewer() {
  return (
    <ResumeDialog labels={ui.resume} pdf={resume.pdf}>
      <LoadingPicture {...getPicture(resume.picture.src)} alt={resume.picture.alt} unoptimized />
      {resume.links.map(({ label, url, area }) => (
        <a
          key={label}
          href={url}
          target="_blank"
          rel="noopener"
          aria-label={`${label} (${ui.newTab})`}
          className={styles.link}
          style={{
            left: `${area.left}%`,
            top: `${area.top}%`,
            width: `${area.width}%`,
            height: `${area.height}%`,
          }}
        />
      ))}
    </ResumeDialog>
  );
}
