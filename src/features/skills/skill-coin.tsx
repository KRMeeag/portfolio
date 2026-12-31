'use client';

import { useEffect } from 'react';
import { SceneSkeleton } from '@/components/skeleton/scene-skeleton';
import { Skeleton } from '@/components/skeleton/skeleton';
import { SkillLogo } from '@/components/skill-logo';
import { fill } from '@/lib/fill';
import { useStageView } from '@/lib/use-stage-view';
import { viewPoint } from '@/lib/view-point';
import type { ScreenWords } from '@/three/props/motion';
import type { SkillGroup } from './skill-groups';
import styles from './skills.module.css';

type Props = {
  groups: SkillGroup[];
  group: number;
  skill: number;
  screens: ScreenWords;
  /** What it shows, with places for the names of the group and the skill. */
  label: string;
};

/** How much of it must be on screen before the coin and the things around it pop in. */
const AUDIENCE = 0.28;

/** The coin with the logo of a skill, and the things that belong to its group. */
export function SkillCoin({ groups, group, skill, screens, label }: Props) {
  const { name, skills, props } = groups[group]!;
  const { icon, name: skillName } = skills[skill]!;

  const { canvas, view, status, isLoading } = useStageView({
    create: async (stage, still) => {
      const { createSkillsView } = await import('@/three/skills/skills-view');
      const scenes = groups.map(({ props, theme }) => ({ props, color: theme.background }));
      return createSkillsView(stage, { groups: scenes, group, icon, skill, screens, still });
    },
    visible: AUDIENCE,
  });

  useEffect(() => view.current?.show(group, icon, skill), [view, status, group, icon, skill]);

  return (
    <div
      role="img"
      aria-label={fill(label, { group: name, skill: skillName })}
      className="absolute inset-0"
    >
      <SceneSkeleton isLoading={isLoading} className={styles.shapes}>
        <Skeleton className="rounded-full" />
        {props.map((prop) => (
          <Skeleton key={prop} className="rounded-2xl" />
        ))}
      </SceneSkeleton>
      <canvas
        ref={canvas}
        className="absolute inset-0 size-full"
        onPointerMove={(event) => {
          const [x, y] = viewPoint(event.currentTarget, event);
          view.current?.lookAt({ x, y });
        }}
        onPointerLeave={() => view.current?.lookAt(null)}
      />
      {status === 'flat' && (
        <div className={styles.flat}>
          <SkillLogo icon={icon} className="size-1/2" />
        </div>
      )}
    </div>
  );
}
