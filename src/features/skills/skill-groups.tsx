'use client';

import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { SkillLogo } from '@/components/skill-logo';
import type { ExploreLabels } from '@/lib/content/labels';
import type { SkillIcon } from '@/lib/skill-logos';
import { playSound } from '@/lib/sound/sound';
import type { PropName } from '@/three/models';
import type { ScreenWords } from '@/three/props/motion';
import { SkillCoin } from './skill-coin';
import styles from './skills.module.css';

export type SkillGroup = {
  name: string;
  theme: { background: string; ink: string; soft: string };
  props: PropName[];
  skills: { name: string; icon: SkillIcon }[];
};

type Props = {
  groups: SkillGroup[];
  labels: ExploreLabels['skills'];
  screens: ScreenWords;
  /** The heading of the section. */
  children: ReactNode;
};

const tabId = (index: number) => `skill-tab-${index}`;
const panelId = (index: number) => `skill-panel-${index}`;

/** Tabs with the skills of each group. The section takes the colour of the group. */
export function SkillGroups({ groups, labels, screens, children }: Props) {
  const [{ group, skill }, setShown] = useState({ group: 0, skill: 0 });
  const tabs = useRef<HTMLDivElement>(null);
  const { background, ink, soft } = groups[group]!.theme;

  const show = (index: number) => {
    if (index === group) return;
    playSound('tab');
    setShown({ group: index, skill: 0 });
  };
  const moveWithKeys = (event: KeyboardEvent) => {
    const last = groups.length - 1;
    const target = {
      ArrowRight: group === last ? 0 : group + 1,
      ArrowLeft: group === 0 ? last : group - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    show(target);
    tabs.current?.querySelectorAll<HTMLElement>('[role="tab"]')[target]?.focus();
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className={styles.section}
      style={{ '--page-paper': background, '--page-ink': ink, '--soft': soft } as CSSProperties}
    >
      <div className={styles.grid}>
        <div className={styles.head}>{children}</div>
        <div
          ref={tabs}
          role="tablist"
          aria-label={labels.groups}
          onKeyDown={moveWithKeys}
          className={`mt-7 flex flex-wrap gap-2.5 ${styles.tabs}`}
        >
          {groups.map(({ name }, index) => (
            <button
              key={name}
              type="button"
              role="tab"
              id={tabId(index)}
              aria-selected={index === group}
              aria-controls={panelId(index)}
              tabIndex={index === group ? 0 : -1}
              onClick={() => show(index)}
              className="min-h-12 rounded-full border-2 border-current px-5 font-bold whitespace-nowrap transition-colors duration-200 aria-selected:border-(--page-ink) aria-selected:bg-(--page-ink) aria-selected:text-(--page-paper)"
            >
              {name}
            </button>
          ))}
        </div>
        <div className={`mt-6 ${styles.panels}`}>
          {groups.map(({ name, skills }, index) => (
            <div
              key={name}
              role="tabpanel"
              id={panelId(index)}
              aria-labelledby={tabId(index)}
              hidden={index !== group}
              className={styles.panel}
            >
              {/* Without JavaScript there are no tabs, so every group is on the page. */}
              <p className={styles.name}>{name}</p>
              <ul className={styles.skills}>
                {skills.map(({ name, icon }, place) => (
                  <li
                    key={name}
                    className={styles.skill}
                    data-shown={place === skill}
                    onPointerEnter={() => setShown({ group: index, skill: place })}
                  >
                    <SkillLogo icon={icon} className="size-6.5 flex-none" />
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={styles.art}>
          <SkillCoin
            groups={groups}
            group={group}
            skill={skill}
            screens={screens}
            label={labels.scene}
          />
        </div>
      </div>
    </section>
  );
}
