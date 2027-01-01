'use client';

import { useState } from 'react';
import { shortestWay } from '@/lib/shortest-way';

/** Where the visitor is: a project, and one of the things to know about it. */
export type Visit = { project: number; beat: number };

type Tour = {
  current: Visit;
  /** Where the visitor came from, while its picture slides away. */
  previous?: Visit;
  direction: 'next' | 'previous';
};

type Options = { projects: number; beats: number; onChange: (project: number) => void };

/** The way through the projects, one thing at a time. */
export function useTour({ projects, beats, onChange }: Options) {
  const [tour, setTour] = useState<Tour>({
    current: { project: 0, beat: 0 },
    direction: 'next',
  });
  const { current } = tour;

  const goToProject = (project: number) => {
    if (project === current.project) return;
    setTour({
      current: { project, beat: 0 },
      previous: current,
      direction: shortestWay(current.project, project, projects) > 0 ? 'next' : 'previous',
    });
    onChange(project);
  };
  const goToBeat = (beat: number) => setTour({ ...tour, current: { ...current, beat } });

  return {
    ...tour,
    isLastBeat: current.beat === beats - 1,
    start: (project: number) => setTour({ current: { project, beat: 0 }, direction: 'next' }),
    goToProject,
    goToBeat,
  };
}

export type TourState = ReturnType<typeof useTour> & {
  /** The next thing about this project, or the next project. */
  goOn: () => void;
};
