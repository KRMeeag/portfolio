import type { ReactNode } from 'react';
import type { Block as Content } from './blocks';
import styles from './block.module.css';

type Props = { block: Content; name: string; figure: ReactNode; children?: ReactNode };

const Paragraphs = ({ text }: { text: string[] }) =>
  text.map((paragraph) => (
    <p key={paragraph} className={styles.text}>
      {paragraph}
    </p>
  ));

/** The words of one stop. The first one in a section carries the section's name. */
export function Block({ block: { id, part }, name, figure, children }: Props) {
  const opens = 'lead' in part;
  const NoteHeading = opens ? 'h3' : 'h4';

  return (
    <div id={id} className={styles.block} data-opens={opens}>
      {opens ? (
        <>
          <h2 className={styles.name}>{name}</h2>
          <p className={styles.lead}>{part.lead}</p>
        </>
      ) : (
        <h3 className={styles.heading}>{part.heading}</h3>
      )}
      <Paragraphs text={part.text} />
      {figure}
      {part.notes?.map(({ heading, text }) => (
        <div key={heading} className={styles.note}>
          <NoteHeading className={styles.noteHeading}>{heading}</NoteHeading>
          <Paragraphs text={text} />
        </div>
      ))}
      {children}
    </div>
  );
}
