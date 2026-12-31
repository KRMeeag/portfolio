'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import { Skeleton } from './skeleton';

/** A picture with a skeleton in its place until it has loaded. What is around it has a position. */
export function LoadingPicture({ alt, className = 'relative', ...picture }: ImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const stop = () => setIsLoading(false);

  return (
    <>
      {isLoading && <Skeleton className="absolute inset-0 bg-cream text-ink [--shine:0.7]" />}
      <Image {...picture} alt={alt} className={className} onLoad={stop} onError={stop} />
    </>
  );
}
