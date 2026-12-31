const base =
  'inline-flex items-center justify-center gap-3 rounded-full font-bold no-underline transition duration-250 ease-spring';

const kinds = {
  solid:
    'bg-ink text-cream shadow-[0_5px_0_var(--color-shade)] hover:-translate-y-0.5 hover:shadow-[0_7px_0_var(--color-shade)] active:translate-y-0.5 active:shadow-[0_2px_0_var(--color-shade)]',
  /** On a coloured section: cream, with the words in the section's own colour. */
  light:
    'bg-cream text-(--page-paper) hover:-translate-y-0.5 hover:shadow-[0_8px_0_-2px_rgb(0_0_0/0.25)]',
  /** On a coloured section: in the section's own two colours, filled or as a line. */
  tinted: 'border-2 border-(--page-ink) bg-(--page-ink) text-(--page-paper) hover:-translate-y-0.5',
  line: 'border-2 border-current hover:-translate-y-0.5',
  outline: 'border-[2.5px] border-outline text-outline hover:bg-outline hover:text-cream',
};

const sizes = {
  small: 'min-h-12 px-6 [@media(width<23.75rem)]:px-4.5 text-[1.0625rem] md:min-h-13',
  medium: 'min-h-14 px-6.5 text-[1.0625rem]',
  large: 'min-h-13.5 px-5 text-[1.0625rem] md:min-h-15 md:px-7 md:text-lg',
};

/** The look of a button, for whatever the element is: a link, a button or a router link. */
export const buttonStyles = (kind: keyof typeof kinds, size: keyof typeof sizes = 'medium') =>
  `${base} ${kinds[kind]} ${sizes[size]}`;
