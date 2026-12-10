'use client';

import type { ComponentPropsWithoutRef } from 'react';

import { useEffect, useState } from 'react';

import { SkipNavigationLink } from '@/components/ui/elements/skip-navigation-link';
import { Container } from '@/components/ui/layout/container';
import { Link } from '@/components/ui/link/link';
import { cn } from '@/lib/utils';

type NavbarProps = Omit<ComponentPropsWithoutRef<'header'>, 'className'>;

export function Navbar({ children, ...props }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <header
      className="pointer-events-none sticky top-0 z-30 py-3"
      data-scrolled={scrolled}
      {...props}
    >
      <Container>
        <SkipNavigationLink />
        <div
          className={cn(
            'pointer-events-auto relative mx-auto flex w-full items-center justify-between gap-2 rounded-full py-2 transition-[max-width,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            scrolled ? 'max-w-[1120px] px-3 sm:px-5' : 'max-w-[1280px] px-0',
          )}
        >
          <div
            aria-hidden="true"
            className={cn(
              'nav-glass pointer-events-none absolute inset-0 rounded-full transition-opacity duration-200 motion-reduce:transition-none',
              scrolled ? 'opacity-100' : 'opacity-0',
            )}
          />
          <Link
            aria-label="Glenn Reyes, home"
            className="relative inline-flex min-h-11 shrink-0 items-center rounded-full"
            href="/"
          >
            Glenn Reyes
          </Link>
          <div className="relative">{children}</div>
        </div>
      </Container>
    </header>
  );
}
