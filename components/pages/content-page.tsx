import type { MdxPage } from '@/lib/pages';

import { Page } from '@/components/ui/layout/page';

interface ContentPageProps {
  page: MdxPage;
}

/** Renders a plain MDX page from `content/pages` with its header. */
export function ContentPage({ page }: ContentPageProps) {
  const { content, frontmatter } = page;

  return (
    <Page>
      <Page.Header lead={frontmatter.lead}>
        {frontmatter.heading ?? frontmatter.title}
      </Page.Header>
      <Page.Body>{content}</Page.Body>
    </Page>
  );
}
