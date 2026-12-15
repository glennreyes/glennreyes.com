'use client';

import { Play, Plus } from 'lucide-react';
import { useState } from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ProgressiveImage } from '@/components/ui/progressive-image';
import type { MediaTag, SiteMedia } from '@/lib/site-content';
import { cn } from '@/lib/utils';

type GalleryFilter = 'all' | MediaTag;

const filterOptions: ReadonlyArray<{ id: GalleryFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'napaling', label: 'Napaling' },
  { id: 'moalboal', label: 'Moalboal' },
  { id: 'film', label: 'Films' },
];

interface MediaGalleryProps {
  items: SiteMedia[];
}

export function MediaGallery({ items }: MediaGalleryProps) {
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const showFilters =
    items.length > 1 && items.some((media) => (media.tags?.length ?? 0) > 0);
  const visibleItems =
    filter === 'all'
      ? items
      : items.filter((media) => media.tags?.includes(filter) ?? false);

  return (
    <div className="grid gap-6">
      {showFilters ? (
        <fieldset
          aria-label="Filter gallery"
          className="flex min-w-0 flex-wrap gap-2"
        >
          {filterOptions.map(({ id, label }) => {
            const active = filter === id;
            return (
              <button
                aria-pressed={active}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-full border px-4 transition-colors',
                  active
                    ? 'bg-foreground text-background border-foreground'
                    : 'hover:bg-accent',
                )}
                key={id}
                onClick={() => {
                  setFilter(id);
                }}
                type="button"
              >
                {label}
              </button>
            );
          })}
        </fieldset>
      ) : null}

      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((media) => (
          <Dialog key={media.id}>
            <div className="grid gap-4">
              <DialogTrigger
                aria-label={'Open ' + media.collection + ': ' + media.caption}
                className="group aspect-portrait bg-muted relative overflow-hidden rounded-xl"
                type="button"
              >
                <ProgressiveImage
                  alt={media.alt}
                  className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  src={media.src}
                />
                <span className="absolute right-5 bottom-5 grid size-11 place-items-center rounded-md bg-black text-white group-focus-visible:bg-white group-focus-visible:text-black">
                  {media.video !== undefined ? (
                    <Play aria-hidden="true" className="size-4" />
                  ) : (
                    <Plus aria-hidden="true" className="size-4" />
                  )}
                </span>
              </DialogTrigger>
              <div className="flex flex-wrap justify-between gap-2">
                <p>{media.caption}</p>
                <p className="text-muted-foreground">{media.collection}</p>
              </div>
            </div>
            <DialogContent className="max-h-dialog overflow-y-auto sm:max-w-3xl">
              <DialogTitle>{media.caption}</DialogTitle>
              <DialogDescription>{media.collection}</DialogDescription>
              {media.video !== undefined ? (
                <video
                  aria-label={media.alt}
                  className="max-h-gallery w-full rounded-md bg-black"
                  controls
                  playsInline
                  poster={media.src}
                  preload="none"
                >
                  <source src={media.video} type="video/mp4" />
                  Your browser does not support this film.
                </video>
              ) : (
                <div className="aspect-portrait bg-muted max-h-gallery relative w-full overflow-hidden rounded-md">
                  <ProgressiveImage
                    alt={media.alt}
                    className="object-contain"
                    fill
                    sizes="(max-width: 767px) 92vw, 48rem"
                    src={media.src}
                  />
                </div>
              )}
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </div>
  );
}
