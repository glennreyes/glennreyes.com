'use client';

import type { ComponentProps, ReactNode } from 'react';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '@ui-sdk/react/drawer';
import { XIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

const Sheet = Drawer;
const SheetTrigger = DrawerTrigger;
const SheetTitle = DrawerTitle;
const SheetDescription = DrawerDescription;

type SheetContentProps = Omit<
  ComponentProps<typeof DrawerContent>,
  'className' | 'children'
> & {
  className?: string;
  children?: ReactNode;
};

function SheetContent({ className, children, ...props }: SheetContentProps) {
  return (
    <>
      <DrawerBackdrop className="fixed inset-0 bg-black/25 dark:bg-black/35" />
      <DrawerContent
        initialFocus="[data-close-menu]"
        className="text-foreground fixed inset-y-0 right-0 m-0 ml-auto flex h-dvh w-[min(24rem,92vw)] flex-col outline-none motion-safe:transition-opacity motion-safe:duration-150 motion-safe:ease-out motion-safe:data-ending-style:opacity-0 motion-safe:data-starting-style:opacity-0"
        {...props}
      >
        <span
          aria-hidden="true"
          className="nav-sheet-glass pointer-events-none absolute inset-0 -z-10"
        />
        <div
          className={cn(
            'relative flex min-h-0 flex-1 flex-col gap-4',
            className,
          )}
        >
          {children}
        </div>
        <DrawerClose
          aria-label="Close Menu"
          data-close-menu
          className="hover:bg-accent pressable focus-visible:bg-foreground focus-visible:text-background absolute top-4 right-4 grid size-11 place-items-center rounded-full"
        >
          <XIcon aria-hidden="true" className="size-4" />
        </DrawerClose>
      </DrawerContent>
    </>
  );
}

export { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription };
