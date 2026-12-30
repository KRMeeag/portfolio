'use client';

/**
 * Runs before the first paint, when the browser reads the page. React never runs a script that it
 * renders itself, so in the browser it becomes plain text.
 */
export function InlineScript({ code }: { code: string }) {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}
