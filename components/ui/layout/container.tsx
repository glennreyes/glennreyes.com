import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/utils';

import { Slot } from '../slot';

interface ContainerProps extends ComponentPropsWithoutRef<'div'> {
  asChild?: boolean;
}

export function Container({ asChild, className, ...props }: ContainerProps) {
  const classes = cn('container', className);

  if (asChild) {
    return <Slot className={classes} {...props} />;
  }

  return <div className={classes} {...props} />;
}
