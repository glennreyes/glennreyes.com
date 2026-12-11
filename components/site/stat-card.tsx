import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';

import { SectionLink } from '@/components/site/section-link';
import type { SportStat } from '@/lib/site-content';
import { cn } from '@/lib/utils';

interface StatCardProps {
  headingId: string;
  eyebrow: string;
  title: string;
  image: {
    src: string;
    alt: string;
    objectPosition: 'top' | 'center';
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
      className="grid gap-6 rounded-xl border p-5 md:grid-cols-12 md:items-stretch md:gap-8 md:p-6"
    >
      <div className="aspect-portrait bg-muted relative overflow-hidden rounded-lg md:col-span-4 md:aspect-auto md:h-full md:min-h-80">
        <Image
          alt={image.alt}
          className={cn(
            'object-cover',
            image.objectPosition === 'top' ? 'object-top' : 'object-center',
          )}
          fill
          priority={priority}
          sizes="(max-width: 767px) 100vw, 24rem"
          src={image.src}
        />
      </div>
      <div className="grid content-center gap-5 md:col-span-8">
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
          <SectionLink href={link.href}>
            <span>{link.label}</span>
            <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
          </SectionLink>
        )}
      </div>
    </section>
  );
}
