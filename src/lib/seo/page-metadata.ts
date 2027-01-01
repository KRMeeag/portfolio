import type { Metadata } from 'next';
import { site } from '@/lib/content';
import { previewAddress, previewSize } from './link-preview';

type Page = {
  type: 'article' | 'profile';
  title: string;
  description: string;
  path: string;
  /** What the picture in a link preview says, for people who can’t see it. */
  preview: string;
};

/** Everything search engines and link previews need to know about one page. */
export const pageMetadata = ({ type, title, description, path, preview }: Page): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    type,
    siteName: site.name,
    title: `${title} | ${site.name}`,
    description,
    url: path,
    images: [{ url: previewAddress(path), ...previewSize, type: 'image/png', alt: preview }],
  },
  twitter: { card: 'summary_large_image' },
});
