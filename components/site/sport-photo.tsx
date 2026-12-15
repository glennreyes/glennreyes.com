import { ViewTransition } from 'react';

import { SiteImage } from '@/components/ui/site-image';

interface SportPhotoProps {
  alt: string;
  className?: string;
  preload?: boolean;
  sizes: string;
  src: string;
}

export function SportPhoto({ src, alt, ...props }: SportPhotoProps) {
  const name = 'photo' + src.replaceAll(/[/.]/g, '-');

  return (
    <ViewTransition default="none" name={name} share="photo">
      <SiteImage alt={alt} data-shared={src} fill src={src} {...props} />
    </ViewTransition>
  );
}
