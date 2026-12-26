import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import { listTools } from '@/lib/mcp';
import { GET, POST } from './route';

function post(body: unknown) {
  return POST(
    new NextRequest('http://localhost/mcp', {
      body: JSON.stringify(body),
      headers: { 'content-type': 'application/json' },
      method: 'POST',
    }),
  );
}

describe('MCP API route', () => {
  it('returns the endpoint and registered tools on GET', async () => {
    const response = GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      endpoint: '/mcp',
      tools: listTools(),
    });
  });

  it('lists the registered tools via POST tools/list', async () => {
    const response = await post({ method: 'tools/list' });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ tools: listTools() });
  });

  it.each(['get_newsletter_stats', 'create_newsletter_campaign'])(
    'rejects the retired %s tool',
    async (name) => {
      const response = await post({ method: 'tools/call', params: { name } });

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        isError: true,
        content: [
          {
            type: 'text',
            text: expect.stringContaining(`Unknown tool: ${name}`),
          },
        ],
      });
    },
  );

  it('validates missing tool names', async () => {
    const response = await post({ method: 'tools/call', params: {} });

    expect(response.status).toBe(400);
  });

  it('rejects unsupported methods', async () => {
    const response = await post({ method: 'unknown' });

    expect(response.status).toBe(400);
  });
});
