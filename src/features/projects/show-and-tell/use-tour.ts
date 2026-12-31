'use client';

import { useState } from 'react';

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

  const goToProject = (next: number) => {
    const project = (next + projects) % projects;
    if (project === current.project) return;
    setTour({
      current: { project, beat: 0 },
      previous: current,
      direction: next > current.project ? 'next' : 'previous',
    });
    onChange(project);
  };
  const goToBeat = (beat: number) => {
    if (beat < 0 || beat >= beats) return;
    setTour({ ...tour, current: { ...current, beat } });
  };

  return {
    ...tour,
    isLastBeat: current.beat === beats - 1,
    start: (project: number) => setTour({ current: { project, beat: 0 }, direction: 'next' }),
    goToProject,
    goToBeat,
    goOn: () =>
      current.beat < beats - 1 ? goToBeat(current.beat + 1) : goToProject(current.project + 1),
  };
}

export type TourState = ReturnType<typeof useTour>;
