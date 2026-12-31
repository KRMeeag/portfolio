import type { Frame } from '@/three/figure/frame';
import { Skeleton } from './skeleton';
import styles from './skeleton.module.css';

/**
 * The drawing goes from the tip of the hair to the shoes, so it is taller than its frame. Both are
 * shares of the frame's height.
 */
const DRAWING = { above: 0.035, height: 1.76 };

type Props = {
  /** The same place that the 3D mini-me gets. */
  frame: Frame;
};

/** The outline of the mini-me. The scene cuts it off where it cuts the mini-me. */
export function MiniMeSkeleton({ frame }: Props) {
  const { top, bottom, x = 0 } = frame;
  const height = 50 * (top - bottom);
  const place = {
    top: `${50 * (1 - top) - DRAWING.above * height}%`,
    left: `${50 * (1 + x)}%`,
    height: `${DRAWING.height * height}%`,
  };
  return (
    <div className={styles.miniMe} style={place}>
      <Skeleton className="size-full" />
    </div>
  );
}
