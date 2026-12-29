import Image from 'next/image';
import { getPicture } from '@/lib/pictures';

type Props = { picture: string; sizes: string; className?: string };

/**
 * The box of a project, with its shadow on the floor. The shadow is painted: a drop shadow left a
 * hole at the top of the page in WebKit.
 */
export function BoxPicture({ picture, sizes, className = '' }: Props) {
  return (
    <span className={`block ${className}`}>
      <span className="absolute inset-x-0 -bottom-[18%] h-[45%] bg-[radial-gradient(closest-side,var(--color-shade)_30%,transparent)]" />
      <Image {...getPicture(picture)} alt="" sizes={sizes} className="relative h-auto w-full" />
    </span>
  );
}
