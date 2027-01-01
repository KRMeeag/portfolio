import type { ReactNode } from 'react';
import { ArrowButton } from '@/components/button/arrow-button';
import { Icon } from '@/components/icon/icon';
import type { ExploreLabels } from '@/lib/content/labels';
import { fill } from '@/lib/fill';
import { playSound } from '@/lib/sound/sound';
import styles from './actions.module.css';
import { CodeMenu } from './code-menu';
import type { TourState } from './use-tour';

type Props = {
  words: ExploreLabels['showAndTell'];
  projects: { id: string; title: string; teaser: string; caseStudy: string; code: ReactNode[] }[];
  tour: TourState;
};

/** Where to go from here: the full story, the code, or another project. */
export function Actions({ words, projects, tour }: Props) {
  const { current, isLastBeat, goToProject } = tour;
  const { id, title, caseStudy, code } = projects[current.project]!;
  const position = { current: current.project + 1, total: projects.length };

  return (
    <div className={styles.actions}>
      <div className={styles.links}>
        <a
          href={caseStudy}
          className={styles.story}
          data-calls={isLastBeat}
          onClick={() => playSound('page')}
        >
          <span>
            <span className={styles.wide}>{words.caseStudy}</span>
            <span className={styles.tiny}>{words.caseStudyShort}</span>
            <span className="sr-only">, {title}</span>
            {/* The longest one sets the width, so the button stays the same size. */}
            <span className={styles.teasers}>
              {projects.map((project) => (
                <span key={project.id} data-current={project.id === id}>
                  {project.teaser}
                </span>
              ))}
            </span>
          </span>
          <Icon name="arrow" size={18} />
        </a>
        <CodeMenu key={id} label={words.code} title={title} links={code} />
      </div>
      <div className={styles.turn}>
        <ArrowButton
          label={words.previousProject}
          direction="previous"
          className={styles.arrow}
          onClick={() => goToProject(current.project - 1)}
        />
        {(['long', 'medium', 'short'] as const).map((size) => (
          <span key={size} data-size={size}>
            {fill(words.position[size], position)}
          </span>
        ))}
        <ArrowButton
          label={words.nextProject}
          direction="next"
          className={styles.arrow}
          onClick={() => goToProject(current.project + 1)}
        />
      </div>
    </div>
  );
}
