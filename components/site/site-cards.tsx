import { ArrowUpRight } from 'lucide-react';
import type { StaticImageData } from 'next/image';

import { Link } from '@/components/ui/link/link';
import { SiteImage } from '@/components/ui/site-image';
import { cn } from '@/lib/utils';

interface SiteCardsProps {
  headingLevel: 'h2' | 'h3';
  items: ReadonlyArray<{
    href: string;
    title: string;
    description: string;
    action: string;
    image?: { src: string | StaticImageData; alt: string };
  }>;
}

export function SiteCards({ headingLevel: Heading, items }: SiteCardsProps) {
  const twoColumns = items.length === 2;
  const imageSizes = twoColumns
    ? '(min-width: 80rem) 40rem, (min-width: 48rem) 50vw, 100vw'
    : '(min-width: 80rem) 27rem, (min-width: 48rem) 33vw, 100vw';

  return (
    <ul
      className={cn(
        'grid gap-3',
        twoColumns ? 'md:grid-cols-2' : 'md:grid-cols-3',
      )}
    >
      {items.map(({ href, title, description, action, image }) => (
        <li key={href}>
          <Link
            className="hover:bg-accent/70 focus-visible:bg-accent/70 flex h-full min-h-52 flex-col overflow-hidden rounded-xl border transition-colors"
            href={href}
          >
            {image === undefined ? null : (
              <div className="bg-muted relative aspect-video border-b">
                <SiteImage
                  alt={image.alt}
                  className="object-cover grayscale"
                  fill
                  sizes={imageSizes}
                  src={image.src}
                />
              </div>
            )}
            <div className="flex flex-1 flex-col gap-4 p-6">
              <Heading className="font-medium">{title}</Heading>
              <p className="text-muted-foreground flex-1">{description}</p>
              <span className="inline-flex min-h-11 items-center gap-2">
                {action}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
