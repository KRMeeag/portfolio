import type { CSSProperties } from 'react';
import { caseStudies, ui, type Evidence as Content, type Project } from '@/lib/content';
import { caseStudySections } from '@/lib/content/options';
import { getPicture } from '@/lib/pictures';
import { routes } from '@/lib/routes';
import { Block } from './block';
import { getBlocks, getStops } from './blocks';
import styles from './case-study.module.css';
import { CodeLinks } from './code-links';
import { Cover } from './cover';
import { Evidence } from './evidence/evidence';
import { Figure } from './figure';
import { NextSteps } from './next-steps';
import { Panel } from './panel';
import { ProgressBar } from './progress-bar';
import { TopLinks } from './top-links';

type Props = { project: Project; next: Project };

const showInPanel = (evidence?: Content) => {
  if (!evidence) return undefined;
  if (evidence.type === 'picture') return { picture: evidence.picture, focus: evidence.focus };
  return { drawing: <Evidence evidence={evidence} /> };
};

/** The full story of a project, in six sections that are always the same. */
export function CaseStudy({ project, next }: Props) {
  const { slug, theme, caseStudy, pictures, skim } = project;
  const { sections, sectionsLabel } = caseStudies;
  const back = `${routes.skim}#${slug}`;
  const stops = getStops(caseStudy);
  const blocks = caseStudySections.flatMap((section) => getBlocks(caseStudy, section));
  const used = new Set(
    blocks.flatMap(({ part: { evidence } }) =>
      evidence?.type === 'picture' ? [evidence.picture] : [],
    ),
  );
  const colors = {
    '--color': theme.color,
    '--ink': theme.ink,
    '--background': theme.background,
  } as CSSProperties;

  return (
    <div style={colors}>
      <main id="content">
        <Cover project={project} back={back} stops={stops} />
        <ProgressBar
          back={{ label: caseStudies.back, href: back }}
          label={sectionsLabel}
          progress={caseStudies.progress}
          sections={sections}
          stops={stops}
        />
        <div className={styles.columns}>
          <div className={styles.words}>
            {caseStudySections.map((section) => (
              <section key={section} aria-label={sections[section]}>
                {getBlocks(caseStudy, section).map((block, index, all) => (
                  <Block
                    key={block.id}
                    block={block}
                    name={sections[section]}
                    figure={
                      block.part.evidence && (
                        <Figure evidence={block.part.evidence} project={project} />
                      )
                    }
                  >
                    {section === 'outcomes' && index === all.length - 1 && (
                      <div className="mt-3">
                        <h3 className={styles.links}>{caseStudies.links}</h3>
                        <CodeLinks project={project} className="mt-3.5" />
                      </div>
                    )}
                  </Block>
                ))}
              </section>
            ))}
          </div>
          <Panel
            stops={stops.map((stop, index) => ({
              ...stop,
              shows: showInPanel(blocks[index]?.part.evidence),
            }))}
            pictures={[...used].map((name) => ({
              name,
              picture: getPicture(pictures[name]!.src),
              alt: pictures[name]!.alt,
            }))}
            background={skim.pictureBackground}
            labels={{
              links: sectionsLabel,
              open: ui.pictures.openWhole,
              close: ui.pictures.close,
            }}
            sections={sections}
          >
            <TopLinks back={back} />
          </Panel>
        </div>
      </main>
      <NextSteps next={next} contact={`${routes.skim}#contact`} />
    </div>
  );
}
