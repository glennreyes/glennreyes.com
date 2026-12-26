import type { MDXRemoteProps } from 'next-mdx-remote/rsc';

import { MDXRemote } from 'next-mdx-remote/rsc';

import { compileMdx } from '@/lib/mdx/compile';
import { components } from '@/lib/mdx/components';
import { mdxOptions } from '@/lib/mdx/options';

type MDXContentProps = Omit<MDXRemoteProps, 'components' | 'options'> & {
  components?: MDXRemoteProps['components'];
};

export async function MDXContent({
  components: overrides,
  ...props
}: MDXContentProps) {
  if (
    overrides === undefined &&
    typeof props.source === 'string' &&
    Object.keys(props).length === 1
  ) {
    return compileMdx(props.source);
  }

  return (
    <MDXRemote
      components={{ ...components, ...overrides }}
      options={mdxOptions}
      {...props}
    />
  );
}
