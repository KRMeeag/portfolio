import { InlineScript } from '@/components/inline-script';
import { ZoomablePicture } from '@/components/picture-viewer/zoomable-picture';
import { caseStudies, ui, type Project } from '@/lib/content';
import { getPicture } from '@/lib/pictures';
import type { Stop } from './blocks';
import { BoxPicture } from './box-picture';
import { CodeLinks } from './code-links';
import styles from './cover.module.css';
import { SectionLinks } from './section-links';
import { TopLinks } from './top-links';

type Props = { project: Project; stops: Stop[] };

const id = 'cover';
const longTitle = 8;

/**
 * Chrome decides on the first frame whether the picture may grow, and that can be before it has applied
 * the style sheet that allows it. Reading a size applies it. This goes before the cover, because the
 * first frame may come as soon as the cover starts.
 */
const applyStyles = 'document.documentElement.offsetWidth';

/** The cover of a booklet, in the colour of the project's box. */
export function Cover({ project, stops }: Props) {
  const { slug, title, box, caseStudy, pictures, skim } = project;
  const { src, alt } = pictures[caseStudy.cover]!;
  const facts = [
    [caseStudies.facts.role, caseStudy.role],
    [caseStudies.facts.when, caseStudy.when],
    [caseStudies.facts.builtWith, caseStudy.builtWith.join(', ')],
  ];

  return (
    <>
      {/* Nothing shows before the cover is here, so the picture can grow into it. */}
      <link rel="expect" href={`#${id}`} blocking="render" />
      <InlineScript code={applyStyles} />
      <header id={id} className={styles.cover}>
        <div className={styles.booklet}>
          <div className={styles.spine} aria-hidden="true">
            <i />
            <i />
          </div>
          <TopLinks project={slug} className={styles.top} />
          <div className={styles.words}>
            <h1 className={styles.title} data-long={title.length > longTitle}>
              {title}
            </h1>
            <p className={styles.lead}>{caseStudy.lead}</p>
            <dl className={styles.facts}>
              {facts.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <CodeLinks project={project} />
          </div>
          <div className={styles.picture}>
            <div className="relative w-full">
              <ZoomablePicture
                picture={getPicture(src)}
                alt={alt}
                background={skim.pictureBackground}
                sizes="(min-width: 56.25rem) 52vw, 86vw"
                isFirst
                labels={ui.pictures}
                className={`${styles.frame} [view-transition-name:project-picture]`}
              />
              <BoxPicture
                picture={box.picture}
                sizes="200px"
                className={`${styles.box} [view-transition-name:project-box]`}
              />
            </div>
          </div>
          <div className={styles.sections}>
            <SectionLinks
              label={caseStudies.sectionsLabel}
              sections={caseStudies.sections}
              stops={stops}
            />
          </div>
        </div>
      </header>
    </>
  );
}
