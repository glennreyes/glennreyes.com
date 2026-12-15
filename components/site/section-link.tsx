import type { ReactNode } from 'react';
import { Link } from '@/components/ui/link/link';
import { cn } from '@/lib/utils';

interface SectionLinkProps {
  href: string;
  stretch?: boolean;
  children: ReactNode;
}
export function SectionLink({
  href,
  children,
  stretch = false,
}: SectionLinkProps) {
  return (
    <Link
      className={cn(
        '-mx-3 inline-flex min-h-11 w-fit items-center rounded-lg px-3 py-2 transition-colors',
        stretch
          ? 'after:absolute after:inset-0'
          : 'hover:bg-accent focus-visible:bg-accent',
      )}
      href={href}
    >
      {children}
    </Link>
  );
}
