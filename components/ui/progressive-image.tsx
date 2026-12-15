'use client';

import type { ImageProps } from 'next/image';
import type { CSSProperties } from 'react';

import Image from 'next/image';
import { useCallback, useState } from 'react';

import { cn } from '@/lib/utils';

interface Preview {
  style: CSSProperties;
  fading: boolean;
}

export function ProgressiveImage({
  alt,
  src,
  blurDataURL,
  className,
  fill,
  onLoad,
  ...props
}: ImageProps) {
  const hasBlur = typeof src !== 'string' || blurDataURL !== undefined;
  const [preview, setPreview] = useState<Preview>();

  // Keep the exact background Next renders, but only if it was visible for
  // a frame. Cached images and images decoded before hydration stay sharp.
  const retainPreview = useCallback((image: HTMLImageElement | null) => {
    if (
      image === null ||
      image.complete ||
      !window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches
    ) {
      return undefined;
    }
    const frame = requestAnimationFrame(() => {
      if (image.complete) {
        return;
      }
      const { backgroundImage, backgroundPosition, backgroundSize } =
        image.style;
      setPreview({
        style: { backgroundImage, backgroundPosition, backgroundSize },
        fading: false,
      });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <span
      className={fill === true ? 'absolute inset-0' : 'relative block'}
      onErrorCapture={() => setPreview(undefined)}
    >
      <Image
        alt={alt}
        blurDataURL={blurDataURL}
        className={className}
        fill={fill}
        onLoad={(event) => {
          // Next fires onLoad after decoding the full image.
          setPreview((current) => current && { ...current, fading: true });
          onLoad?.(event);
        }}
        placeholder={hasBlur ? 'blur' : 'empty'}
        ref={retainPreview}
        src={src}
        {...props}
      />
      {preview !== undefined && (
        <span
          aria-hidden="true"
          className={cn(
            className,
            'pointer-events-none absolute inset-0 size-full bg-no-repeat',
            !hasBlur && 'bg-muted',
            preview.fading &&
              'animate-[fade-out_380ms_ease-in-out_both] opacity-0',
          )}
          onAnimationEnd={() => setPreview(undefined)}
          style={preview.style}
        />
      )}
    </span>
  );
}
