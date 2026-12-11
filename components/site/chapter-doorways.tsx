import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';

import speaking from '@/assets/images/speaking.jpg';
import { Link } from '@/components/ui/link/link';
import type { ChapterId } from '@/lib/site-content';
import { chapterDoorways } from '@/lib/site-content';
import { cn } from '@/lib/utils';

interface ChapterDoorwaysProps {
  current: Exclude<ChapterId, 'tech'>;
}

export function ChapterDoorways({ current }: ChapterDoorwaysProps) {
  const destinations = chapterDoorways.filter((item) => item.id !== current);

  return (
    <section
      aria-labelledby="other-chapters-heading"
      className="grid gap-4 border-t pt-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-medium" id="other-chapters-heading">
          {destinations.length === 1 ? 'Other chapter' : 'Other chapters'}
        </h2>
        <p className="text-muted-foreground">
          Switch between the different sides of what I do.
        </p>
      </div>
      <ul
        className={cn(
          'grid gap-3',
          destinations.length > 1 && 'md:grid-cols-2',
        )}
      >
        {destinations.map(({ alt, description, href, image, title }) => (
          <li key={href}>
            <Link
              className="hover:bg-accent/70 focus-visible:bg-accent/70 flex h-full items-center gap-4 rounded-xl border p-4 transition-colors"
              href={href}
            >
              <div className="bg-muted relative h-24 w-22 shrink-0 overflow-hidden rounded-md">
                {image !== undefined ? (
                  <Image
                    alt={alt}
                    className="object-cover"
                    fill
                    sizes="88px"
                    src={image}
                  />
                ) : (
                  <Image
                    alt={alt}
                    className="object-cover grayscale"
                    fill
                    placeholder="blur"
                    sizes="88px"
                    src={speaking}
                  />
                )}
              </div>
              <div className="grid min-w-0 flex-1 gap-1">
                <h3 className="font-medium">{title}</h3>
                <p className="text-muted-foreground">{description}</p>
              </div>
              <ArrowUpRight
                aria-hidden="true"
                className="text-muted-foreground size-4 shrink-0"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
