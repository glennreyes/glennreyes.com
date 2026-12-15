import type { ComponentPropsWithoutRef } from 'react';

type MainProps = Omit<ComponentPropsWithoutRef<'main'>, 'className'>;

export function Main({ children, ...props }: MainProps) {
  return (
    <main
      className="space-y-20 py-8 focus:outline-hidden lg:py-12"
      id="main"
      tabIndex={-1}
      {...props}
    >
      {children}
    </main>
  );
}
