/* One shape for each bar: where it starts and how wide it is. */
const bars =
  'M0 0h2v40h-2zM4 0h2v40h-2zM7 0h1v40h-1zM9 0h2v40h-2zM12 0h3v40h-3zM17 0h1v40h-1zM19 0h2v40h-2zM24 0h1v40h-1zM27 0h1v40h-1zM31 0h1v40h-1zM33 0h1v40h-1zM35 0h3v40h-3zM41 0h1v40h-1zM44 0h1v40h-1zM47 0h2v40h-2zM52 0h1v40h-1zM54 0h3v40h-3zM59 0h3v40h-3zM64 0h1v40h-1zM67 0h2v40h-2zM70 0h3v40h-3zM74 0h3v40h-3zM78 0h3v40h-3zM83 0h2v40h-2zM88 0h2v40h-2zM93 0h3v40h-3zM99 0h2v40h-2zM103 0h1v40h-1zM106 0h4v40h-4z';

/** Only for show: it says nothing a scanner can read. */
export function Barcode({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 112 40" className={className} aria-hidden="true">
      <path d={bars} fill="currentColor" />
    </svg>
  );
}
