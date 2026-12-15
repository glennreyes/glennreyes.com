'use client';

import { ArrowLeft } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { buttonVariants } from '@/components/ui/button';
import { Link } from '@/components/ui/link/link';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { personalChaptersPublished } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface ChapterLink {
  href: string;
  label: string;
}

type Chapter = 'tech' | 'sport';

type SurfaceChapter = Chapter | 'freediving';

const chapterLinks: Record<Chapter, ChapterLink> = {
  tech: { href: '/', label: 'Tech' },
  sport: { href: '/sport', label: 'Sports' },
};

const chapterNavigation: Record<Chapter, ChapterLink[]> = {
  tech: [
    { href: '/posts', label: 'Posts' },
    { href: '/projects', label: 'Projects' },
    { href: '/agents', label: 'Agents' },
    { href: '/speaking', label: 'Sessions' },
    { href: '/about', label: 'About' },
  ],
  sport: personalChaptersPublished
    ? [
        { href: '/sport', label: 'Overview' },
        { href: '/freediving', label: 'Freediving' },
        { href: '/sport/running', label: 'Running' },
        { href: '/sport/hyrox', label: 'HYROX' },
      ]
    : [chapterLinks.sport],
};

const chapters: Chapter[] = ['tech', 'sport'];

function getChapter(pathname: string): Chapter {
  if (
    pathname === '/freediving' ||
    pathname === '/sport' ||
    pathname.startsWith('/sport/')
  ) {
    return 'sport';
  }
  return 'tech';
}

function getSurfaceChapter(pathname: string): SurfaceChapter {
  if (pathname === '/freediving') {
    return 'freediving';
  }
  return getChapter(pathname);
}

function getCurrent(
  href: string,
  pathname: string,
): 'page' | 'location' | undefined {
  if (href === pathname) {
    return 'page';
  }
  const ancestor =
    (href.startsWith('/') &&
      href !== '/sport' &&
      pathname.startsWith(href + '/')) ||
    (href === '/speaking' &&
      ['/talks', '/workshops', '/appearances'].some(
        (path) => pathname === path || pathname.startsWith(path + '/'),
      ));
  return ancestor ? 'location' : undefined;
}

interface HighlightBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

function measureHighlight(nav: HTMLElement): HighlightBox | null {
  const link = nav.querySelector('[data-highlighted]');
  if (link === null) {
    return null;
  }
  const box = link.getBoundingClientRect();
  if (box.width === 0) {
    return null;
  }
  // Measure from the right edge, which stays put when another chapter's
  // links change the width of the navigation.
  const frame = nav.getBoundingClientRect();
  return {
    x: box.right - frame.right,
    y: box.top - frame.top,
    width: box.width,
    height: box.height,
  };
}

function isSameBox(a: HighlightBox, b: HighlightBox) {
  return (
    Math.abs(a.x - b.x) < 0.5 &&
    Math.abs(a.y - b.y) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  );
}

interface PrimaryHighlightProps {
  href: string | undefined;
  onPlace: (placed: boolean) => void;
}

// Slides only with `transform`, which the compositor keeps animating while the
// next page renders. The clip ends at the link's right edge and the fill
// starts at its left edge, so both ends stay round as the width changes. Both
// spans must be wider than the widest link plus half its height.
function PrimaryHighlight({ href, onPlace }: PrimaryHighlightProps) {
  const clipRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const placedRef = useRef<HighlightBox | null>(null);

  useLayoutEffect(() => {
    const clip = clipRef.current;
    const fill = fillRef.current;
    const nav = clip?.parentElement ?? null;
    if (clip === null || fill === null || nav === null) {
      return undefined;
    }

    const place = (glide: boolean) => {
      const next = href === undefined ? null : measureHighlight(nav);
      const previous = placedRef.current;
      placedRef.current = next;
      if (next === null) {
        clip.style.opacity = '0';
        return;
      }
      if (previous !== null && isSameBox(previous, next)) {
        return;
      }
      // Appear in place, and follow resizes such as font swaps without sliding.
      const slide = glide && previous !== null;
      const reach = clip.offsetWidth;
      clip.toggleAttribute('data-glide', slide);
      fill.toggleAttribute('data-glide', slide);
      clip.style.top = `${next.y}px`;
      clip.style.height = `${next.height}px`;
      clip.style.transform = `translateX(${next.x}px)`;
      fill.style.transform = `translateX(${reach - next.width}px)`;
      clip.style.opacity = '1';
      onPlace(true);
    };

    place(true);
    const observer = new ResizeObserver(() => {
      place(false);
    });
    observer.observe(nav);
    return () => {
      observer.disconnect();
    };
  }, [href, onPlace]);

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute right-0 w-96 overflow-hidden rounded-full opacity-0 transition-none duration-300 ease-[cubic-bezier(0.25,0.25,0.15,1)] motion-safe:data-glide:transition-transform"
      ref={clipRef}
    >
      <span
        className="bg-foreground/5 block size-full rounded-full transition-none duration-300 ease-[cubic-bezier(0.25,0.25,0.15,1)] motion-safe:data-glide:transition-transform"
        ref={fillRef}
      />
    </span>
  );
}

interface ChapterLinksProps {
  links: ChapterLink[];
  pathname: string;
  highlighted?: string;
  highlightPlaced?: boolean;
  mobile?: boolean;
  secondary?: boolean;
  onHighlight?: (href: string) => void;
  onNavigate?: () => void;
}

function ChapterLinks({
  links,
  pathname,
  highlighted,
  highlightPlaced = false,
  mobile = false,
  secondary = false,
  onHighlight,
  onNavigate,
}: ChapterLinksProps) {
  const primaryBar = !mobile && !secondary;

  return (
    <ul
      aria-label={secondary ? 'Other chapters' : 'Chapter links'}
      className={cn(
        mobile ? 'grid gap-1' : 'flex items-center gap-1',
        secondary && 'border-foreground/15',
        secondary && (mobile ? 'border-t pt-4' : 'border-l pl-3'),
      )}
    >
      {links.map(({ href, label }) => {
        const current = getCurrent(href, pathname);
        const highlight = primaryBar && href === highlighted;
        // Next.js calls `onNavigate` only for client-side navigations, so
        // modified clicks that open a new tab leave the highlight in place.
        // Hash links render a plain anchor, which doesn't take the prop.
        const navigateProps =
          onHighlight !== undefined && href.startsWith('/')
            ? {
                onNavigate: () => {
                  onHighlight(href);
                },
              }
            : undefined;
        return (
          <li key={href}>
            <Link
              aria-current={current}
              className={cn(
                'relative inline-flex min-h-11 items-center px-3 whitespace-nowrap',
                mobile ? 'hover:bg-muted flex' : 'rounded-full',
                secondary && !mobile && 'hover:bg-foreground/5',
                !primaryBar && 'aria-[current]:bg-foreground/5',
                primaryBar ? 'transition-[color]' : 'transition-colors',
                // Server-rendered stand-in until the sliding highlight is
                // placed. It must not fade, or both would show for a moment.
                highlight && !highlightPlaced && 'bg-foreground/5',
                current !== undefined
                  ? !primaryBar && 'font-medium'
                  : secondary
                    ? 'text-muted-foreground hover:text-foreground'
                    : 'hover:text-muted-foreground',
              )}
              data-highlighted={highlight ? true : undefined}
              href={href}
              onClick={onNavigate}
              {...navigateProps}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

interface PendingNavigation {
  from: string;
  href: string;
}

function MenuIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <line x1="4" x2="20" y1="9" y2="9" />
      <line x1="10" x2="20" y1="15" y2="15" />
    </svg>
  );
}

export function Menu() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<PendingNavigation | null>(null);
  const [highlightPlaced, setHighlightPlaced] = useState(false);
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  if (pending !== null && pending.from !== pathname) {
    setPending(null);
  }
  const chapter = getChapter(pathname);
  const surfaceChapter = getSurfaceChapter(pathname);

  useLayoutEffect(() => {
    if (previousPathname.current === pathname) {
      return;
    }
    previousPathname.current = pathname;

    // The header survives navigation. Let the next Tab start in the new
    // content without disturbing scroll restoration or an open dialog.
    if (document.querySelector('header:focus-within') !== null) {
      document.getElementById('main')?.focus({ preventScroll: true });
    }
  }, [pathname]);

  useEffect(() => {
    document.documentElement.dataset.chapter = surfaceChapter;
  }, [surfaceChapter]);
  const primary = chapterNavigation[chapter];
  const home = chapterLinks[chapter].href;
  const mobilePrimary = [
    { href: home, label: 'Home' },
    ...primary.filter(({ href }) => href !== home),
  ];
  const secondary = chapters
    .filter((item) => item !== chapter)
    .map((item) => chapterLinks[item]);
  // Move the highlight on click instead of waiting for the next page to
  // render, then keep it there once the route commits.
  const highlighted =
    pending?.href ??
    primary.find(({ href }) => getCurrent(href, pathname) !== undefined)?.href;

  function closeMenu() {
    setOpen(false);
  }

  function highlight(href: string) {
    setPending({ from: pathname, href });
  }

  return (
    <>
      <nav
        aria-label="Main navigation"
        className="relative hidden items-center gap-3 lg:flex"
      >
        <PrimaryHighlight href={highlighted} onPlace={setHighlightPlaced} />
        <ChapterLinks
          highlightPlaced={highlightPlaced}
          highlighted={highlighted}
          links={primary}
          pathname={pathname}
          onHighlight={highlight}
        />
        <ChapterLinks links={secondary} pathname={pathname} secondary />
      </nav>
      <div className="flex items-center gap-2 lg:hidden">
        {chapter !== 'tech' ? (
          <Link
            className="hover:bg-accent inline-flex min-h-11 items-center gap-2 rounded-full px-3"
            href="/"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Tech
          </Link>
        ) : null}
        <Sheet onOpenChange={setOpen} open={open} side="right">
          <SheetTrigger
            aria-expanded={open}
            aria-label="Open Menu"
            className={cn(
              buttonVariants({ size: 'icon', variant: 'ghost' }),
              'group relative isolate rounded-full',
            )}
          >
            <span
              aria-hidden="true"
              className="nav-menu-glass pointer-events-none absolute inset-0 -z-10 rounded-full transition-opacity duration-200 group-focus-visible:opacity-0 motion-reduce:transition-none"
            />
            <MenuIcon />
          </SheetTrigger>
          <SheetContent className="overflow-y-auto py-6 pt-20 pr-6 pl-14">
            <SheetTitle className="sr-only">
              {chapterLinks[chapter].label}
            </SheetTitle>
            <SheetDescription className="sr-only">
              Navigate within this chapter or switch to another.
            </SheetDescription>
            <nav aria-label="Main navigation" className="grid gap-4 pb-4">
              <ChapterLinks
                links={mobilePrimary}
                pathname={pathname}
                onNavigate={closeMenu}
                mobile
              />
              <ChapterLinks
                links={secondary}
                pathname={pathname}
                onNavigate={closeMenu}
                mobile
                secondary
              />
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
