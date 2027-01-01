import type { CSSProperties } from 'react';
import { buttonStyles } from '@/components/button/button-styles';
import { ExternalLink } from '@/components/external-link';
import { Icon } from '@/components/icon/icon';
import { ZoomablePicture } from '@/components/picture-viewer/zoomable-picture';
import { skim, ui, type Project as ProjectContent } from '@/lib/content';
import { contrast } from '@/lib/content/contrast';
import { getPicture } from '@/lib/pictures';
import { routes } from '@/lib/routes';
import { ExpandableRow } from './expandable-row';
import styles from './project.module.css';

const labels = skim.projects;

type Props = { project: ProjectContent; isFirst: boolean };

export function Project({ project, isFirst }: Props) {
  const { slug, title, links, theme } = project;
  const { line, picture, pictureBackground, role, result, tools, did, steps } = project.skim;
  const { teaser } = project.showAndTell;
  const { src, alt } = project.pictures[picture]!;

  return (
    <article
      id={slug}
      className="scroll-mt-18 md:scroll-mt-26"
      style={{ '--color': theme.color } as CSSProperties}
    >
      <ExpandableRow
        title={title}
        labels={labels}
        picture={
          <ZoomablePicture
            picture={getPicture(src)}
            alt={alt}
            background={pictureBackground}
            edge={contrast(pictureBackground, '#FFFFFF') < 1.5}
            sizes="(min-width: 75rem) 336px, (min-width: 56.25rem) 248px, 100vw"
            isFirst={isFirst}
            labels={ui.pictures}
          />
        }
        words={
          <>
            <h3 className="text-[1.75rem] display leading-[1.04] md:text-[2.125rem]">{title}</h3>
            <p className="mt-2.5 max-w-[36ch] leading-[1.45] font-medium text-pretty text-prose md:text-[1.1875rem]">
              {line}
            </p>
            <dl className="mt-3.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4.5 gap-y-1 leading-[1.42]">
              <dt className="font-medium text-soft">{labels.role}</dt>
              <dd className="font-bold text-pretty">{role}</dd>
              <dt className="font-medium text-soft">{labels.result}</dt>
              <dd className="font-bold text-pretty">{result}</dd>
              <dt className="font-medium text-soft">{labels.tools}</dt>
              <dd className="font-bold text-pretty">{tools.join(', ')}</dd>
            </dl>
          </>
        }
      >
        <div className="grid gap-x-14 gap-y-7 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="grid content-start gap-7">
            <div>
              <h4 className={styles.heading}>{labels.did}</h4>
              <ul className={styles.did}>
                {did.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <a href={routes.caseStudy(slug)} className={buttonStyles('solid')}>
                <span className="leading-tight">
                  {labels.caseStudy}
                  <span className="sr-only">, {title}</span>
                  <span className="mt-0.5 block text-[0.9375rem] font-medium">{teaser}</span>
                </span>
                <Icon name="arrow" />
              </a>
              <ul className="flex flex-wrap gap-x-5">
                {links.map(({ label, url }) => (
                  <li key={url}>
                    <ExternalLink
                      href={url}
                      className="flex min-h-11 items-center gap-2 font-bold text-link"
                    >
                      <Icon name="github" />
                      {label}
                      <span className="sr-only">, {title}</span>
                    </ExternalLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div>
            <h4 className={styles.heading}>{labels.steps}</h4>
            <ol className={styles.steps}>
              {steps.map(({ name, text }) => (
                <li key={name}>
                  <b>{name}</b>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </ExpandableRow>
    </article>
  );
}
