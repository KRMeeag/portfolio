import type { Evidence as Content } from '@/lib/content';
import { Clock } from './clock';
import { DataTable } from './data-table';
import { Diagram } from './diagram';
import styles from './evidence.module.css';
import { Facts } from './facts';
import { Ownership } from './ownership';

/** Everything that can stand beside the words, except a picture. */
export type DrawnEvidence = Exclude<Content, { type: 'picture' }>;

function Drawing({ evidence }: { evidence: DrawnEvidence }) {
  switch (evidence.type) {
    case 'table':
      return <DataTable {...evidence} />;
    case 'diagram':
      return <Diagram {...evidence} />;
    case 'ownership':
      return <Ownership {...evidence} />;
    case 'facts':
      return <Facts {...evidence} />;
    case 'clock':
      return <Clock {...evidence} />;
  }
}

export function Evidence({ evidence }: { evidence: DrawnEvidence }) {
  return (
    <div className={styles.evidence}>
      <Drawing evidence={evidence} />
      {evidence.caption && (
        <p className={styles.caption}>
          {evidence.captionShowsKey && <i className={styles.key} />}
          {evidence.caption}
        </p>
      )}
    </div>
  );
}
