import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { InlineScript } from '@/components/inline-script';
import { ResumeViewer } from '@/components/resume/resume-viewer';
import { Scrollbar } from '@/components/scrollbar/scrollbar';
import { TabNap } from '@/components/tab-nap';
import { returningVisitScript } from '@/features/loader/returning-visit-script';
import { site, ui } from '@/lib/content';
import { getSiteUrl } from '@/lib/seo/site-url';
import '@/styles/globals.css';
import { bricolage } from './fonts';

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: { default: site.name, template: `%s | ${site.name}` },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={bricolage.variable}
      data-scroll-behavior="smooth"
      // A script marks returning visitors here before React starts.
      suppressHydrationWarning
    >
      <body>
        <InlineScript code={returningVisitScript} />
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
