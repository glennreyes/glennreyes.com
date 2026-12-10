import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { ArrowLeft } from 'lucide-react';

import { Divider } from '../elements/divider';
import { Link } from '../link/link';
import { H1 } from '../typography/h1';
import { Lead } from '../typography/lead';
import { Meta } from '../typography/meta';
import { Container } from './container';

type ArticleProps = Omit<ComponentPropsWithoutRef<'article'>, 'className'>;

function Article({ children, ...props }: ArticleProps) {
  return (
    <Container asChild className="space-y-12" {...props}>
      <article>{children}</article>
    </Container>
  );
}

interface ArticleBackLink {
  href: string;
  label: string;
}

interface ArticleHeaderProps extends Omit<
  ComponentPropsWithoutRef<'header'>,
  'className' | 'title'
> {
  back?: ArticleBackLink;
  lead?: ReactNode;
  meta?: ReactNode;
}

function ArticleHeader({
  back,
  children,
  lead,
  meta,
  ...props
}: ArticleHeaderProps) {
  const hasMeta = meta !== null && meta !== undefined;

  return (
    <header className="mx-auto grid max-w-[70ch] gap-4" {...props}>
      {back !== undefined ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <Link
            aria-label={`Back to ${back.label}`}
            className="group text-muted-foreground hover:bg-foreground/5 hover:text-foreground -ml-3 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 transition-colors"
            href={back.href}
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none"
            />
            <span>{back.label}</span>
          </Link>
          {hasMeta ? <Meta>{meta}</Meta> : null}
        </div>
      ) : hasMeta ? (
        <Meta>{meta}</Meta>
      ) : null}
      <H1>{children}</H1>
      {lead !== null && lead !== undefined ? <Lead>{lead}</Lead> : null}
    </header>
  );
}

type ArticleBodyProps = Omit<ComponentPropsWithoutRef<'article'>, 'className'>;

function ArticleBody(props: ArticleBodyProps) {
  return (
    <div className="prose prose-slate dark:prose-invert mx-auto" {...props} />
  );
}

type ArticleFooterProps = Omit<
  ComponentPropsWithoutRef<'article'>,
  'className'
>;

function ArticleFooter(props: ArticleFooterProps) {
  return (
    <>
      <div className="mx-auto max-w-[70ch]">
        <Divider />
      </div>
      <footer className="mx-auto grid max-w-[70ch] gap-12" {...props} />
    </>
  );
}

type ArticleComponent = typeof Article & {
  Body: typeof ArticleBody;
  Footer: typeof ArticleFooter;
  Header: typeof ArticleHeader;
};

const ArticleComponentWithSections: ArticleComponent = Object.assign(Article, {
  Body: ArticleBody,
  Footer: ArticleFooter,
  Header: ArticleHeader,
});

export { ArticleComponentWithSections as Article };
