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
  frame?: Frame;
  /** Without a frame, this sets the top, the left and the height. */
  className?: string;
};

/** The outline of the mini-me. The scene cuts it off where it cuts the mini-me. */
export function MiniMeSkeleton({ frame, className = '' }: Props) {
  return (
    <div className={`${styles.miniMe} ${className}`} style={frame && placeInFrame(frame)}>
      <Skeleton className="size-full" />
    </div>
  );
}

function placeInFrame({ top, bottom, x = 0 }: Frame) {
  const height = 50 * (top - bottom);
  return {
    top: `${50 * (1 - top) - DRAWING.above * height}%`,
    left: `${50 * (1 + x)}%`,
    height: `${DRAWING.height * height}%`,
  };
}
