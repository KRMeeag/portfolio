import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ScenePreview } from '@/features/hero/scene-preview';
import { hero } from '@/lib/content';

export const metadata: Metadata = { title: '3D preview', robots: { index: false } };

/** A page for whoever works on the 3D. It exists only while running `npm run dev`. */
export default function DevPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <ScenePreview traits={hero.traits} screens={hero.screens} />;
}
