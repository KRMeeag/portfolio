import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ResumeViewer } from '@/components/resume/resume-viewer';
import { Scrollbar } from '@/components/scrollbar/scrollbar';
import { TabNap } from '@/components/tab-nap';
import { site } from '@/lib/content';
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
        {children}
        <ResumeViewer />
        <Scrollbar />
        <TabNap icon="/images/tab-icon/nap.svg" />
      </body>
    </html>
  );
}
