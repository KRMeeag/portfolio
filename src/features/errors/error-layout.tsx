import type { CSSProperties, ReactNode } from 'react';
import { Header } from '@/components/header/header';
import { routes } from '@/lib/routes';
import styles from './error-layout.module.css';

type Props = {
  name: string;
  background: string;
  /** One entry for each line. */
  heading: string[];
  /** A short line under the heading. */
  code?: string;
  headerLink?: ReactNode;
  text: ReactNode;
  children: ReactNode;
  /** A picture that stands on the bottom edge of the page. */
  scene?: ReactNode;
};

/** The frame of every error page: what happened and what to do on one side, a picture on the other. */
export function ErrorLayout({
  name,
  background,
  heading,
  code,
  headerLink,
  text,
  children,
  scene,
}: Props) {
  const longest = Math.max(...heading.map((line) => line.length));

  return (
    <div className={`${styles.page} ${background}`}>
      <Header name={name} home={routes.explore} className={styles.header}>
        {headerLink}
      </Header>
      <main id="content" className={styles.main}>
        <h1 className={styles.heading} style={{ '--longest': longest } as CSSProperties}>
          {heading.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h1>
        {code && <p className={styles.code}>{code}</p>}
        <p className={styles.text}>{text}</p>
        {children}
      </main>
      {scene}
    </div>
  );
}
