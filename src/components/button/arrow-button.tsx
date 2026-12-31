import type { ComponentProps } from 'react';
import { Icon } from '@/components/icon/icon';

type Props = Omit<ComponentProps<'button'>, 'type' | 'children'> & {
  label: string;
  direction: 'previous' | 'next';
};

/** A round button to the one before or the one after. */
export function ArrowButton({ label, direction, className = '', ...props }: Props) {
  return (
    <button
      {...props}
      type="button"
      aria-label={label}
      className={`grid flex-none place-items-center rounded-full border-2 transition duration-250 ease-spring hover:scale-106 hover:bg-[color-mix(in_srgb,currentcolor_16%,transparent)] ${className}`}
    >
      <Icon
        name="chevron"
        size={26}
        className={direction === 'next' ? '-rotate-90' : 'rotate-90'}
      />
    </button>
  );
}
