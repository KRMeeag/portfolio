import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { site } from '@/lib/content';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: site.name,
  // The site isn't ready to be found yet: this goes away with the first real page.
  robots: { index: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
