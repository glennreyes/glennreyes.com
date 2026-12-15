import type { ComponentPropsWithoutRef } from 'react';

type BodyProps = Omit<ComponentPropsWithoutRef<'body'>, 'className'>;

export function Body(props: BodyProps) {
  return (
    <body
      className="min-h-screen min-w-[320px] antialiased selection:bg-neutral-100/75 dark:selection:bg-neutral-800/75"
      {...props}
    />
  );
}
