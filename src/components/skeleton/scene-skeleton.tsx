import type { ReactNode } from 'react';
import styles from './skeleton.module.css';

type Props = {
  isLoading: boolean;
  className?: string;
  /** Skeletons in the places of the things to come. */
  children: ReactNode;
};

/** The shapes of a 3D scene, until the scene itself is there. It fills the element around it. */
export function SceneSkeleton({ isLoading, className = '', children }: Props) {
  return (
    <div aria-hidden="true" className={`${styles.scene} ${className}`} data-loading={isLoading}>
      {children}
    </div>
  );
}
