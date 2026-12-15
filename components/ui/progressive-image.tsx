'use client';

import type { ImageProps } from 'next/image';

import Image from 'next/image';

// Skip cached images, including ones that finished before hydration.
function revealWhenLoaded(image: HTMLImageElement | null) {
  if (image === null || image.complete) {
    return undefined;
  }
  const start = performance.now();
  const reveal = () => {
    if (
      performance.now() - start < 80 ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    // Add to existing filters such as the grayscale project thumbnails.
    image.animate(
      { filter: ['blur(6px)', 'blur(0px)'] },
      {
        id: 'image-reveal',
        composite: 'add',
        duration: 220,
        easing: 'ease-out',
      },
    );
  };
  image.addEventListener('load', reveal, { once: true });
  return () => image.removeEventListener('load', reveal);
}

export function ProgressiveImage({
  alt,
  src,
  blurDataURL,
  ...props
}: ImageProps) {
  const preview = typeof src !== 'string' || blurDataURL !== undefined;
  return (
    <Image
      alt={alt}
      blurDataURL={blurDataURL}
      placeholder={preview ? 'blur' : 'empty'}
      ref={revealWhenLoaded}
      src={src}
      {...props}
    />
  );
}
