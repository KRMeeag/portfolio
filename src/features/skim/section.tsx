import type { ReactNode } from 'react';

type Props = { id: string; heading: string; children: ReactNode };

export function Section({ id, heading, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-18 md:scroll-mt-26">
      <h2 id={`${id}-heading`} className="text-[2.125rem] display md:text-[2.75rem]">
        {heading}
      </h2>
      {children}
    </section>
  );
}
