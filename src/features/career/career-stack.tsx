'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import type { BlockLook } from '@/three/career/block';
import styles from './career.module.css';
import { Tower } from './tower';

type Entry = { title: string; organization: string; when: string; note: string };

type Props = {
  background: string;
  /** Newest first. */
  roles: (Entry & { block: BlockLook })[];
  next: Entry & { action: ReactNode };
  /** What the tower looks like, with a place for the names of the blocks. */
  label: string;
  /** The heading of the section. */
  children: ReactNode;
};

/**
 * The list and the tower. Pointing at a role pulls its block out of the tower, and the other way
 * round. Places count from the bottom of the tower, and the next role is above all others.
 */
export function CareerStack({ background, roles, next, label, children }: Props) {
  const [raised, setRaised] = useState<number>();
  const entries = [next, ...roles];

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      style={{ '--page-paper': background } as CSSProperties}
      className="relative bg-(--page-paper)"
    >
      <div className={styles.hazard} />
      <div className={styles.grid}>
        <div className={styles.head}>{children}</div>
        <ol className={styles.list}>
          {entries.map((entry, index) => {
            const place = roles.length - index;
            const block = 'block' in entry ? entry.block : undefined;
            return (
              <li
                key={`${entry.title} ${entry.organization}`}
                className={styles.role}
                data-raised={raised === place}
                onPointerEnter={() => setRaised(place)}
                onPointerLeave={() => setRaised(undefined)}
              >
                <span
                  className={styles.marker}
                  data-next={!block}
                  style={{ backgroundColor: block?.color }}
                />
                <div>
                  <h3 className="text-[1.375rem] display leading-[1.1] md:text-[1.625rem]">
                    {entry.title}
                  </h3>
                  <p className="mt-1 font-semibold text-prose">
                    {entry.organization} <span aria-hidden="true">·</span>{' '}
                    <span className="tabular-nums">{entry.when}</span>
                  </p>
                  <p className="mt-1.5 text-prose">{entry.note}</p>
                  {'action' in entry && entry.action}
                </div>
              </li>
            );
          })}
        </ol>
        <div className={styles.art}>
          <Tower
            blocks={roles.map(({ block }) => block).reverse()}
            raised={raised}
            onRaise={setRaised}
            label={label}
          />
        </div>
      </div>
    </section>
  );
}
