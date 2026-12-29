import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ResumeViewer } from '@/components/resume/resume-viewer';
import { Scrollbar } from '@/components/scrollbar/scrollbar';
import { TabNap } from '@/components/tab-nap';
import { site, ui } from '@/lib/content';
import '@/styles/globals.css';
import { bricolage } from './fonts';

export const metadata: Metadata = {
  title: site.name,
  // The site isn't ready to be found yet: this goes away with the first real page.
  robots: { index: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={bricolage.variable} data-scroll-behavior="smooth">
      <body>
        <a
          href="#content"
          className="fixed top-2 left-2 z-50 -translate-y-20 rounded-full bg-ink px-5 py-3 font-bold text-cream not-focus:opacity-0 focus:translate-y-0"
        >
          {ui.skipToContent}
        </a>
        {children}
        <ResumeViewer />
        <Scrollbar />
        <TabNap icon="/images/tab-icon/nap.svg" />
      </body>
    </html>
  );
}
