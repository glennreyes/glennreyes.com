import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

import { SectionLink } from '@/components/site/section-link';
import { SportPhoto } from '@/components/site/sport-photo';
import type { SportStat } from '@/lib/site-content';
import { cn } from '@/lib/utils';

interface StatCardProps {
  fixedPhoto?: boolean;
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
  fixedPhoto = false,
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
        'gap-6 rounded-xl border p-5 md:gap-8 md:p-6',
        fixedPhoto ? '@container flex flex-wrap' : 'grid md:grid-cols-12',
      )}
    >
      <div
        className={cn(
          'bg-muted relative self-start overflow-hidden rounded-lg',
          fixedPhoto ? 'w-full shrink-0 @2xl:w-72' : 'md:col-span-4',
          image.aspectRatio === '2/3' ? 'aspect-2/3' : 'aspect-portrait',
        )}
      >
        <SportPhoto
          alt={image.alt}
          className="object-cover"
          preload={priority}
          sizes={
            fixedPhoto
              ? '(min-width: 56rem) 18rem, 100vw'
              : '(max-width: 767px) 100vw, 24rem'
          }
          src={image.src}
        />
      </div>
      <div
        className={cn(
          'flex flex-col gap-5',
          fixedPhoto
            ? 'w-full @2xl:flex-1 @2xl:justify-between @2xl:gap-3'
            : 'md:col-span-8',
        )}
      >
        <div className="grid gap-1">
          <span className="text-muted-foreground">{eyebrow}</span>
          <h2 className="font-medium" id={headingId}>
            {title}
          </h2>
        </div>

        <dl
          className={cn(
            'grid grid-cols-2 gap-x-3 gap-y-4 border-y py-4 tabular-nums',
            fixedPhoto ? 'sm:grid-cols-3' : 'sm:flex sm:flex-wrap sm:gap-x-10',
          )}
        >
          {stats.map((stat) => (
            <div className="grid content-start gap-1" key={stat.label}>
              <dt className="text-muted-foreground">{stat.label}</dt>
              <dd className="font-medium">{stat.value}</dd>
            </div>
          ))}
        </dl>

        {children}

        {link === undefined ? null : (
          <div className={cn('mt-auto', fixedPhoto && '@2xl:mt-0')}>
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
