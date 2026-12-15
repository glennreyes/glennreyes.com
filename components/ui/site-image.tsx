import type { ImageProps } from 'next/image';

import Image from 'next/image';

import { ProgressiveImage } from './progressive-image';

// Only the preview for this image crosses the server component boundary.
const previews: Record<string, string | undefined> = JSON.parse(
  process.env.SITE_IMAGE_PREVIEWS ?? '{}',
);

export function SiteImage({ alt, src, ...props }: ImageProps) {
  const blurDataURL = typeof src === 'string' ? previews[src] : undefined;
  if (typeof src === 'string' && blurDataURL === undefined) {
    return <Image alt={alt} src={src} {...props} />;
  }
  return (
    <ProgressiveImage
      alt={alt}
      blurDataURL={blurDataURL}
      src={src}
      {...props}
    />
  );
}
