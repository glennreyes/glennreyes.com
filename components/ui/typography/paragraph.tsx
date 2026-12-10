import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/utils';

import { Slot } from '../slot';

interface ParagraphProps extends ComponentPropsWithoutRef<'p'> {
  asChild?: boolean;
}

export function Paragraph({ asChild, className, ...props }: ParagraphProps) {
  const classes = cn('text-neutral-500 dark:text-neutral-400', className);

  if (asChild) {
    return <Slot className={classes} {...props} />;
  }

  return <p className={classes} {...props} />;
}
