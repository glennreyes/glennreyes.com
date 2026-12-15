import type { ComponentPropsWithoutRef, ReactElement } from 'react';

import { ViewTransition } from 'react';

import { cn } from '@/lib/utils';

interface TitleTransitionProps {
  children: ReactElement;
  href: string;
  preview?: boolean;
}

export function TitleTransition({
  children,
  href,
  preview = false,
}: TitleTransitionProps) {
  const name = (preview ? 'preview' : 'title') + href.replaceAll('/', '-');

  return (
    <ViewTransition default="none" name={name} share="title">
      {children}
    </ViewTransition>
  );
}

interface H1Props extends ComponentPropsWithoutRef<'h1'> {
  titleHref?: string;
}

export function H1({ children, className, titleHref, ...props }: H1Props) {
  const classes = cn('font-medium', className);

  const label = (
    <span className="inline-block bg-gradient-to-r from-black to-neutral-600 bg-clip-text pr-2 text-transparent dark:from-white dark:to-neutral-400">
      {children}
    </span>
  );

  if (titleHref === undefined) {
    return (
      <h1 className={classes} {...props}>
        {label}
      </h1>
    );
  }

  // Match either list to the detail, without flying every preview into the archive.
  return (
    <TitleTransition href={titleHref}>
      <h1 className={cn(classes, 'w-fit')} data-shared={titleHref} {...props}>
        <TitleTransition href={titleHref} preview>
          {label}
        </TitleTransition>
      </h1>
    </TitleTransition>
  );
}
