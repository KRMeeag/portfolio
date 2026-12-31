import { SceneSkeleton } from '@/components/skeleton/scene-skeleton';
import { Skeleton } from '@/components/skeleton/skeleton';
import styles from './award-skeleton.module.css';

/** The shape of an award on its pedestal, while the real one loads. */
export function AwardSkeleton({ isLoading }: { isLoading: boolean }) {
  return (
    <SceneSkeleton isLoading={isLoading} className={styles.shapes}>
      <Skeleton className={styles.award} />
      <Skeleton className={styles.pedestal} />
    </SceneSkeleton>
  );
}
