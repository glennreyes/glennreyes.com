import type { HTMLAttributes } from 'react';

import { cloneElement, isValidElement } from 'react';

import { cn } from '@/lib/utils';

type SlotProps = HTMLAttributes<HTMLElement>;

/**
 * Renders its single child element with these props merged in. Backs the
 * `asChild` prop: `<Card asChild><a href="…" /></Card>` renders an `<a>` with
 * the card's classes. Class names are combined; other props override the
 * child's.
 */
export function Slot({ children, className, ...props }: SlotProps) {
  if (
    !isValidElement<Record<string, unknown> & { className?: string }>(children)
  ) {
    return null;
  }

  return cloneElement(children, {
    ...props,
    className: cn(className, children.props.className),
  });
}
