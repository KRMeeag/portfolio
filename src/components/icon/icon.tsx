import { drawings, type IconName } from './drawings';

type Props = { name: IconName; size?: number; className?: string };

/** Always decorative: the text beside it, or the label of its button, says what it means. */
export function Icon({ name, size = 20, className = '' }: Props) {
  const { shapes, filled } = drawings[name];
  const paint = filled
    ? { fill: 'currentColor' }
    : {
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2.6,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
      };

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className={`flex-none ${className}`}
      {...paint}
    >
      {shapes}
    </svg>
  );
}
