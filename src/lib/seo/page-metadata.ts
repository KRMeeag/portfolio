import type { Metadata } from 'next';
import { site } from '@/lib/content';

type Page = { type: 'article' | 'profile'; title: string; description: string; path: string };

/** Everything search engines and link previews need to know about one page. */
export const pageMetadata = ({ type, title, description, path }: Page): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    type,
    siteName: site.name,
    title: `${title} | ${site.name}`,
    description,
    url: path,
  },
  twitter: { card: 'summary' },
});
