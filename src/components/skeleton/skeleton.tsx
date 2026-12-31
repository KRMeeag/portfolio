import type { CSSProperties } from 'react';
import styles from './skeleton.module.css';

type Props = {
  /** Its size, its place and its corners. */
  className?: string;
  style?: CSSProperties;
};

/** A quiet shape with a light passing over it, where something is still loading. */
export function Skeleton({ className = '', style }: Props) {
  return <span aria-hidden="true" className={`${styles.skeleton} ${className}`} style={style} />;
}
