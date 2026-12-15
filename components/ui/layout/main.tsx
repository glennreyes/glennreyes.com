import type { ComponentPropsWithoutRef } from 'react';

type MainProps = Omit<ComponentPropsWithoutRef<'main'>, 'className'>;

export function Main({ children, ...props }: MainProps) {
  return (
    <main
      className="scroll-mt-24 space-y-20 py-8 focus:outline-none lg:py-12 target:focus-visible:[&_h1]:w-fit target:focus-visible:[&_h1]:rounded-sm target:focus-visible:[&_h1]:outline-2 target:focus-visible:[&_h1]:outline-offset-4"
      id="main"
      tabIndex={-1}
      {...props}
    >
      {children}
    </main>
  );
}
