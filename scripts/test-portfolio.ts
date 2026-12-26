import { execFileSync } from 'node:child_process';
import { globSync, statSync } from 'node:fs';
import { copyFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';

import { talks, workshops } from '../drizzle/schema';

const rerun = process.argv[2] === '--rerun';
const testArgs = process.argv.slice(rerun ? 3 : 2);
const local = process.env.CI === undefined;
if (
  rerun &&
  (!local ||
    !testArgs.some(
      (arg) => arg === '--last-failed' || arg.includes('.spec.ts'),
    ))
) {
  throw new Error('Use --rerun locally with an E2E spec or --last-failed.');
}

const build = 'build/portfolio-tests';
const snapshot = join(build, 'fixture.db');
const manifest = join(build, 'fixture-inputs.json');
const directory = await mkdtemp(join(tmpdir(), 'portfolio-e2e-'));
const archive = join(directory, 'archive.db');
const url = pathToFileURL(archive).href;
const env = {
  ...process.env,
  TURSO_DATABASE_URL: url,
  TURSO_AUTH_TOKEN: 'local-fixture',
  PORTFOLIO_TEST_BUILD: '1',
  PLAYWRIGHT_BUILD: '1',
  PLAYWRIGHT_HTML_OPEN: 'never',
};

function run(...args: string[]) {
  execFileSync('bun', args, { env, stdio: 'inherit' });
}

// Compare input metadata, including additions and deletions. Never read or
// persist environment file contents. Test-only edits can reuse the build.
function fixtureInputs() {
  const files = globSync(['**/*', '.env*'], {
    exclude: [
      'node_modules',
      'build',
      '.next',
      '.content-collections',
      'coverage',
      'e2e',
      'test-results',
      'playwright-report',
      'storybook-static',
      'next-env.d.ts',
      '*.tsbuildinfo',
      'test.db',
    ],
  });
  return JSON.stringify([
    new Date().getUTCFullYear(),
    ...files.sort().flatMap((file) => {
      const stat = statSync(file);
      return stat.isFile()
        ? [[file, stat.size, stat.ctimeMs, stat.mtimeMs]]
        : [];
    }),
  ]);
}

async function buildFixture() {
  const client = createClient({ url });
  try {
    const schema = execFileSync(
      'bun',
      [
        'drizzle-kit',
        'export',
        '--dialect=sqlite',
        '--schema=./drizzle/schema.ts',
      ],
      { encoding: 'utf8' },
    );
    await client.executeMultiple(schema);

    // The conference importer attaches its talk appearance to an existing talk.
    const date = new Date('2026-03-01T00:00:00Z');
    const database = drizzle(client);
    await database.insert(talks).values([
      {
        id: 'fixture-talk',
        slug: 'ui-that-builds-itself',
        title: 'UI That Builds Itself',
        abstract:
          'A talk about [generative interfaces](https://react.dev/).\n\nMore about the talk.',
        tags: ['react'],
        createdAt: date,
        updatedAt: date,
      },
      {
        id: 'fixture-archived-talk',
        slug: 'react-fiber',
        title: 'React Fiber',
        abstract: 'A talk about the history of React reconciliation.',
        slides: 'https://example.com/fiber-slides',
        status: 'INACTIVE',
        tags: ['react'],
        createdAt: new Date('2017-01-01T00:00:00Z'),
        updatedAt: date,
      },
    ]);
    await database.insert(workshops).values({
      id: 'fixture-archived-workshop',
      slug: 'advanced-typescript-for-react',
      title: 'Advanced TypeScript for React',
      description: 'A workshop about typing reusable components.',
      summary: 'Type reusable React components.',
      status: 'INACTIVE',
      tags: ['react', 'typescript'],
      createdAt: date,
      updatedAt: date,
    });
  } finally {
    client.close();
  }

  run('run', 'conference:upsert', 'scripts/data/dutch-ai-conference-2026.json');
  const inputs = local ? fixtureInputs() : undefined;
  run('run', 'build');
  if (inputs !== undefined) {
    // Keep the generated conference IDs identical to the prerendered pages.
    await copyFile(archive, snapshot);
    await writeFile(manifest, inputs);
  }
}

try {
  if (rerun) {
    const previous = await readFile(manifest, 'utf8').catch(() => undefined);
    if (previous !== fixtureInputs()) {
      throw new Error(
        'Missing or stale fixture. Run bun run test:e2e:fixture without --rerun first.',
      );
    }
    await copyFile(snapshot, archive);
  } else {
    await buildFixture();
  }
  run('run', 'test:e2e', ...testArgs);
} finally {
  await rm(directory, { recursive: true, force: true });
}
