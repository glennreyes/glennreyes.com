import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';

async function fixturePort(requested: string | undefined) {
  const port = requested === undefined ? 0 : Number(requested);
  if (
    requested !== undefined &&
    (!Number.isInteger(port) || port < 1 || port > 65535)
  ) {
    throw new Error('PLAYWRIGHT_PORT must be an integer from 1 to 65535');
  }

  const server = createServer();
  try {
    server.listen(port, '127.0.0.1');
    await once(server, 'listening');
    const address = server.address();
    if (address === null || typeof address === 'string') {
      throw new Error('Could not determine the Playwright port');
    }
    return String(address.port);
  } finally {
    server.close();
  }
}

const args = process.argv.slice(2);
if (args.some((arg) => ['--list', '--help', '-h'].includes(arg))) {
  // Include fixture-only routes without loading SQLite or building the site.
  execFileSync('bun', ['run', 'test:e2e', ...args], {
    env: {
      ...process.env,
      PORTFOLIO_TEST_BUILD: '1',
      PLAYWRIGHT_BUILD: '1',
      PLAYWRIGHT_HTML_OPEN: 'never',
    },
    stdio: 'inherit',
  });
} else {
  process.env.PLAYWRIGHT_PORT = await fixturePort(process.env.PLAYWRIGHT_PORT);
  await import('./test-portfolio');
}
