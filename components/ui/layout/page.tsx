import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { ViewTransition } from 'react';

import { H1 } from '../typography/h1';
import { Lead } from '../typography/lead';
import { Meta } from '../typography/meta';
import { Container } from './container';

type PageProps = Omit<ComponentPropsWithoutRef<typeof Container>, 'className'>;

// A streamed page can also mount during hydration. Animate only navigations.
const pageMotion = { default: 'none', navigation: 'page' };

function Page(props: PageProps) {
  return (
    <ViewTransition default="none" enter={pageMotion} exit={pageMotion}>
      <Container className="space-y-12" {...props} />
    </ViewTransition>
  );
}

interface PageHeaderProps extends Omit<
  ComponentPropsWithoutRef<'header'>,
  'className' | 'title'
> {
  lead?: ReactNode;
  meta?: ReactNode;
  titleHref?: string;
}

function PageHeader({
  children,
  lead,
  meta,
  titleHref,
  ...props
}: PageHeaderProps) {
  return (
    <header className="grid max-w-4xl gap-4" {...props}>
      {meta !== null && meta !== undefined ? <Meta>{meta}</Meta> : null}
      <H1 titleHref={titleHref}>{children}</H1>
      {lead !== null && lead !== undefined ? (
        typeof lead === 'string' ? (
          <Lead>{lead}</Lead>
        ) : (
          lead
        )
      ) : null}
    </header>
  );
}

type PageBodyProps = Omit<ComponentPropsWithoutRef<'article'>, 'className'>;

function PageBody(props: PageBodyProps) {
  return (
    <section className="prose prose-neutral dark:prose-invert" {...props} />
  );
}

type PageComponent = typeof Page & {
  Body: typeof PageBody;
  Header: typeof PageHeader;
};

const PageComponentWithSections: PageComponent = Object.assign(Page, {
  Body: PageBody,
  Header: PageHeader,
});

export { PageComponentWithSections as Page };
