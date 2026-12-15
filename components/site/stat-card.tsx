import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

import { SectionLink } from '@/components/site/section-link';
import { SportPhoto } from '@/components/site/sport-photo';
import type { SportStat } from '@/lib/site-content';
import { cn } from '@/lib/utils';

interface StatCardProps {
  widePhoto?: boolean;
  headingId: string;
  eyebrow: string;
  title: string;
  image: {
    src: string;
    alt: string;
    aspectRatio: '2/3' | '4/5';
  };
  stats: readonly SportStat[];
  link?: {
    href: string;
    label: string;
  };
  priority?: boolean;
  children?: ReactNode;
}

export function StatCard({
  widePhoto = false,
  headingId,
  eyebrow,
  title,
  image,
  stats,
  link,
  priority = false,
  children,
}: StatCardProps) {
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'grid gap-6 rounded-xl border p-5 md:gap-8 md:p-6',
        widePhoto ? 'lg:grid-cols-12' : 'md:grid-cols-12',
      )}
    >
      <div
        className={cn(
          'bg-muted relative self-start overflow-hidden rounded-lg',
          widePhoto ? 'lg:col-span-5 xl:col-span-4' : 'md:col-span-4',
          image.aspectRatio === '2/3' ? 'aspect-2/3' : 'aspect-portrait',
        )}
      >
        <SportPhoto
          alt={image.alt}
          className="object-cover"
          preload={priority}
          sizes={
            widePhoto
              ? '(min-width: 64rem) 27rem, 100vw'
              : '(max-width: 767px) 100vw, 24rem'
          }
          src={image.src}
        />
      </div>
      <div
        className={cn(
          'flex flex-col gap-5',
          widePhoto ? 'lg:col-span-7 xl:col-span-8' : 'md:col-span-8',
        )}
      >
        <div className="grid gap-1">
          <span className="text-muted-foreground">{eyebrow}</span>
          <h2 className="font-medium" id={headingId}>
            {title}
          </h2>
        </div>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-4 border-y py-4 tabular-nums sm:flex sm:flex-wrap sm:gap-x-10">
          {stats.map((stat) => (
            <div className="grid content-start gap-1" key={stat.label}>
              <dt className="text-muted-foreground">{stat.label}</dt>
              <dd className="font-medium">{stat.value}</dd>
            </div>
          ))}
        </dl>

        {children}

        {link === undefined ? null : (
          <div className="mt-auto">
            <SectionLink href={link.href}>
              <span>{link.label}</span>
              <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
            </SectionLink>
          </div>
        )}
      </div>
    </section>
  );
}
