import type { MDXComponents } from 'mdx/types';
import type { AnchorHTMLAttributes, ComponentPropsWithoutRef } from 'react';

import { FileText, Link2 } from 'lucide-react';

import { CopyToClipboard } from '@/components/ui/elements/copy-to-clipboard';
import { Video } from '@/components/ui/elements/video';
import { InlineLink } from '@/components/ui/link/inline-link';
import { Link } from '@/components/ui/link/link';
import { SiteImage } from '@/components/ui/site-image';
import { H1 } from '@/components/ui/typography/h1';
import { H2 } from '@/components/ui/typography/h2';
import { H3 } from '@/components/ui/typography/h3';
import { H4 } from '@/components/ui/typography/h4';
import { Lead } from '@/components/ui/typography/lead';
import { cn } from '@/lib/utils';

interface FigureProps extends ComponentPropsWithoutRef<'figure'> {
  'data-rehype-pretty-code-figure'?: string;
  raw?: string;
}

interface FigcaptionProps extends ComponentPropsWithoutRef<'figcaption'> {
  'data-language'?: string;
  'data-rehype-pretty-code-title'?: string;
}

interface CodeProps extends ComponentPropsWithoutRef<'code'> {
  'data-language'?: string;
}

type MDXImageProps = ComponentPropsWithoutRef<'img'>;

function toNumericDimension(
  value: number | string | undefined,
): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number(value);

    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return undefined;
}

function MDXImage({
  alt,
  className,
  height,
  loading,
  src,
  width,
  ...props
}: MDXImageProps) {
  const numericWidth = toNumericDimension(width);
  const numericHeight = toNumericDimension(height);

  if (
    typeof src === 'string' &&
    src.startsWith('/') &&
    numericWidth !== undefined &&
    numericHeight !== undefined
  ) {
    const lowerSrc = src.toLowerCase();
    const unoptimized = lowerSrc.endsWith('.svg') || lowerSrc.endsWith('.gif');

    return (
      <SiteImage
        alt={alt ?? ''}
        className={cn('h-auto w-full rounded-xl', className)}
        height={numericHeight}
        loading={loading ?? 'lazy'}
        quality={75}
        sizes="(max-width: 768px) 100vw, 768px"
        src={src}
        style={{ aspectRatio: numericWidth + ' / ' + numericHeight }}
        unoptimized={unoptimized}
        width={numericWidth}
      />
    );
  }

  return (
    <img
      alt={alt}
      className={cn('h-auto w-full rounded-xl', className)}
      decoding="async"
      height={height}
      loading={loading ?? 'lazy'}
      src={src}
      width={width}
      {...props}
    />
  );
}

interface MDXAnchorProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  'data-heading-anchor'?: string;
}

function MDXAnchor({
  children,
  className,
  'data-heading-anchor': headingAnchor,
  href,
  ...props
}: MDXAnchorProps) {
  if (typeof href !== 'string' || href.length === 0) {
    return null;
  }

  if (headingAnchor !== undefined) {
    return (
      <Link
        className={cn(
          'group/heading-link rounded-sm text-inherit no-underline',
          className,
        )}
        data-heading-anchor={headingAnchor}
        href={href}
        {...props}
      >
        {children}
        <Link2
          aria-hidden="true"
          className="text-muted-foreground pointer-events-none absolute end-full top-[0.5lh] me-2 hidden size-4 -translate-y-1/2 opacity-0 transition-opacity group-hover/heading-link:opacity-100 group-focus-visible/heading-link:opacity-100 md:block"
          focusable="false"
        />
      </Link>
    );
  }

  return (
    <InlineLink
      className={cn('[.prose_&]:font-normal', className)}
      href={href}
      {...props}
    >
      {children}
    </InlineLink>
  );
}

function MDXCode(props: CodeProps) {
  // Handle inline code
  if (props['data-language'] === undefined) {
    return (
      <code
        className="mx-0.5 rounded-md border border-slate-200 bg-slate-50 px-1 before:content-none after:content-none dark:border-slate-800 dark:bg-slate-900"
        {...props}
      />
    );
  }

  return <code {...props} />;
}

function hasTypeProperty(value: unknown): value is { type: unknown } {
  return typeof value === 'object' && value !== null && 'type' in value;
}

function MDXFigure({ children, className, raw, ...props }: FigureProps) {
  // Handle code block wrappers
  if (props['data-rehype-pretty-code-figure'] !== undefined) {
    // Check if figcaption exists in children
    const childrenArray = Array.isArray(children) ? children : [children];
    const hasFigcaption = childrenArray.some((child) => {
      if (child === null || child === undefined) {
        return false;
      }

      if (typeof child !== 'object') {
        return false;
      }

      if (!hasTypeProperty(child)) {
        return false;
      }

      return child.type === 'figcaption';
    });

    return (
      <figure
        className="group relative my-[1.7142857em] overflow-hidden rounded-xl border border-slate-300/25 dark:border-slate-500/25 [&_pre]:my-0 [&_pre]:rounded-none [&+pre]:rounded-t-none"
        {...props}
      >
        {hasFigcaption ? (
          <div className="relative flex items-center justify-end gap-2 bg-slate-900 px-4 py-1 text-slate-400 sm:px-6 dark:bg-slate-950 dark:text-slate-500">
            <div className="-me-2 flex-none">
              <CopyToClipboard value={raw ?? ''} />
            </div>
          </div>
        ) : null}
        {children}
        {!hasFigcaption ? (
          <div className="absolute top-4 right-4 z-10 opacity-0 transition-opacity group-hover:opacity-100">
            <CopyToClipboard value={raw ?? ''} />
          </div>
        ) : null}
      </figure>
    );
  }

  return (
    <figure className={className} {...props}>
      {children}
    </figure>
  );
}

function MDXFigcaption({ children, className, ...props }: FigcaptionProps) {
  return (
    <figcaption
      className="absolute inset-x-0 top-[0.9375rem] mr-16 max-w-full min-w-0 flex-1 [.prose_&]:my-0"
      {...props}
    >
      <div className="absolute inset-y-0 left-0 z-10 w-4 bg-gradient-to-l from-transparent to-slate-900 dark:from-transparent dark:to-slate-950" />
      <div className="absolute inset-y-0 right-0 z-10 w-4 bg-gradient-to-r from-transparent to-slate-900 dark:from-transparent dark:to-slate-950" />
      <div className="overflow-x-auto">
        <div className="flex items-center gap-1.5 pl-4 text-xs text-slate-300/75 sm:pl-6 dark:text-slate-300/75">
          <FileText
            aria-hidden
            className="h-4 w-4 flex-none text-slate-600 dark:text-slate-600"
            strokeWidth={2}
          />
          {children}
        </div>
      </div>
    </figcaption>
  );
}

type H1Props = ComponentPropsWithoutRef<'h1'>;

function MDXH1({ className, ...props }: H1Props) {
  return (
    <H1
      className={cn('not-prose relative scroll-mt-28', className)}
      {...props}
    />
  );
}

type H2Props = ComponentPropsWithoutRef<'h2'>;

function MDXH2({ className, ...props }: H2Props) {
  return (
    <H2
      className={cn(
        'not-prose text-foreground dark:text-foreground relative mt-10 mb-3 scroll-mt-28 first:mt-0',
        className,
      )}
      {...props}
    />
  );
}

type H3Props = ComponentPropsWithoutRef<'h3'>;

function MDXH3({ className, ...props }: H3Props) {
  return (
    <H3
      className={cn(
        'not-prose text-foreground dark:text-foreground relative mt-8 mb-2 scroll-mt-28 font-medium first:mt-0',
        className,
      )}
      {...props}
    />
  );
}

type H4Props = ComponentPropsWithoutRef<'h4'>;

function MDXH4({ className, ...props }: H4Props) {
  return (
    <H4
      className={cn(
        'not-prose text-muted-foreground dark:text-muted-foreground relative mt-6 mb-2 scroll-mt-28 font-medium first:mt-0',
        className,
      )}
      {...props}
    />
  );
}

type StrongProps = ComponentPropsWithoutRef<'strong'>;

function MDXStrong(props: StrongProps) {
  return <strong className="font-medium" {...props} />;
}

type PreProps = ComponentPropsWithoutRef<'pre'>;

function MDXPre(props: PreProps) {
  return (
    <pre
      className="relative block rounded-xl px-0 py-6 selection:bg-white/10 dark:bg-black/75 [&>code]:grid"
      {...props}
    />
  );
}

export const components: MDXComponents = {
  Image: MDXImage,
  Lead,
  Video,
  a: MDXAnchor,
  code: MDXCode,
  figure: MDXFigure,
  figcaption: MDXFigcaption,
  h1: MDXH1,
  h2: MDXH2,
  h3: MDXH3,
  h4: MDXH4,
  strong: MDXStrong,
  pre: MDXPre,
};
