import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/utils';

import { Slot } from '../slot';

interface H4Props extends ComponentPropsWithoutRef<'h4'> {
  asChild?: boolean;
}

export function H4({ asChild, className, ...props }: H4Props) {
  const classes = cn(
    'text-neutral-700 dark:text-neutral-300 font-medium text-base',
    className,
  );

  if (asChild) {
    return <Slot className={classes} {...props} />;
  }

  return <h4 className={classes} {...props} />;
}
