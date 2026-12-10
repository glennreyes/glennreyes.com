import type { Metadata } from 'next';

import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { MCPContent } from '@/components/mcp/mcp-content';
import { MCPSandbox } from '@/components/mcp/mcp-sandbox';
import { Page } from '@/components/ui/layout/page';
import { InlineLink } from '@/components/ui/link/inline-link';
import { Lead } from '@/components/ui/typography/lead';
import { handleToolCall } from '@/lib/mcp';

const file = path.join(process.cwd(), 'content/pages/mcp.mdx');

export const metadata: Metadata = {
  title: 'MCP Server',
  description:
    'Model Context Protocol server interface for Glenn Reyes portfolio',
};

const MCPPage = async () => {
  'use cache';

  const [source, snapshot] = await Promise.all([
    readFile(file, 'utf8'),
    handleToolCall('get_profile_snapshot', {}),
  ]);
  const initialJson = snapshot.content?.[0]?.text ?? '{}';
  const initialTitle =
    typeof snapshot.uiResource?.metadata?.title === 'string'
      ? snapshot.uiResource.metadata.title
      : 'Glenn Reyes Profile Snapshot';

  return (
    <Page>
      <Page.Header
        lead={
          <Lead>
            Explore the Model Context Protocol interface that powers automated
            access to my content, analytics, and tooling. Learn more about the
            standard in the{' '}
            <InlineLink href="https://modelcontextprotocol.io">
              MCP docs
            </InlineLink>
            .
          </Lead>
        }
      >
        MCP Server Interface
      </Page.Header>
      <Page.Body>
        <div className="mx-auto max-w-4xl space-y-8">
          <MCPSandbox initialJson={initialJson} initialTitle={initialTitle} />
          <MCPContent source={source} />
        </div>
      </Page.Body>
    </Page>
  );
};

export default MCPPage;
