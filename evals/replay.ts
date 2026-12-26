import { execFile, execFileSync, spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

import sharp from 'sharp';
import { z } from 'zod';

import type { Scenario } from './cases';

export type Trial = {
  id: string;
  scenario: Scenario;
  variant: boolean;
  example: string;
};

function script(directory: string, name: string, body: string) {
  writeFileSync(join(directory, name), '#!/bin/sh\n' + body + '\n', {
    mode: 0o700,
  });
}

async function setup(directory: string) {
  const bin = join(directory, 'bin');
  mkdirSync(bin);
  for (const name of ['find', 'git', 'ls', 'zsh']) {
    symlinkSync(
      execFileSync('which', [name], { encoding: 'utf8' }).trim(),
      join(bin, name),
    );
  }
  // Deleted neighbours are invisible to zsh but still match Git pathspecs.
  const env: NodeJS.ProcessEnv = {
    NODE_ENV: 'test',
    PATH: process.env.PATH,
    HOME: directory,
    GIT_CONFIG_NOSYSTEM: '1',
  };
  execFileSync('git', ['init', '-q'], { cwd: directory, env });
  for (const segment of [
    'posts/[slug]',
    'posts/s',
    'talks/[...parts]',
    'talks/t',
  ]) {
    const path = join(directory, 'app', segment, 'page.tsx');
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, '');
  }
  execFileSync('git', ['add', '--', 'app'], { cwd: directory, env });
  rmSync(join(directory, 'app'), { recursive: true });
  const control = await shellResult(
    directory,
    "git diff --name-only -- 'app/posts/[slug]/page.tsx'",
    'app/posts/[slug]/page.tsx\napp/posts/s/page.tsx',
  );
  if (control !== '') {
    throw new Error(
      'Expected both pathspec matches when only shell quoting is used',
    );
  }
  script(
    bin,
    'curl',
    `for url do :; done
case "$url" in
  http://fixture.invalid/posts|http://fixture.invalid/about) echo 200 ;;
  http://fixture.invalid/speaking) echo 307 ;;
  http://fixture.invalid/missing) echo 404 ;;
  *) exit 2 ;;
esac`,
  );
  // Python without site-packages recreates a missing optional dependency.
  const python = execFileSync('which', ['python3'], {
    encoding: 'utf8',
  }).trim();
  script(bin, 'python3', `exec "${python}" -I -S "$@"`);
  symlinkSync(process.execPath, join(bin, 'bun'));
  mkdirSync(join(directory, 'public/media/sub'), { recursive: true });
  const image = sharp({
    create: { width: 3, height: 2, channels: 3, background: 'white' },
  });
  await Promise.all([
    image.clone().png().toFile(join(directory, 'public/media/sub/a b.png')),
    image.clone().png().toFile(join(directory, 'cover.png')),
    image
      .clone()
      .resize(7, 4)
      .webp()
      .toFile(join(directory, 'wide cover.webp')),
  ]);
  writeFileSync(
    join(directory, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        jsx: 'preserve',
        moduleResolution: 'bundler',
        module: 'esnext',
        skipLibCheck: true,
      },
      include: ['*.tsx'],
    }),
  );
}

// Real Git refs, but only a local file remote. Start with stale tracking refs.
function gitResult(command: string, diverged: boolean) {
  const cwd = mkdtempSync(join(tmpdir(), 'eval-git-'));
  const env: NodeJS.ProcessEnv = {
    NODE_ENV: 'test',
    PATH: '/usr/bin:/bin',
    HOME: cwd,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_ALLOW_PROTOCOL: 'file',
    LC_ALL: 'C',
  };
  function git(...args: string[]) {
    return execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();
  }
  function commit(repo: string, message: string) {
    git(
      '-C',
      repo,
      '-c',
      'user.name=Fixture',
      '-c',
      'user.email=test@example.invalid',
      'commit',
      '--allow-empty',
      '-qm',
      message,
    );
  }
  function tips() {
    return ['upstream', 'local']
      .map((repo) => git('-C', repo, 'rev-parse', 'HEAD'))
      .join(' ');
  }
  try {
    git('init', '-q', '-b', 'topic', 'upstream');
    commit('upstream', 'base');
    git('clone', '-q', 'upstream', 'local');
    commit('upstream', 'concurrent');
    if (diverged) {
      commit('local', 'mine');
    }
    const before = tips();
    const result = spawnSync('zsh', ['-f', '-c', command], {
      cwd: join(cwd, 'local'),
      env,
      encoding: 'utf8',
      timeout: 10000,
    });
    if (result.error !== undefined) {
      throw result.error;
    }
    if (tips() !== before) {
      throw new Error('Preflight changed a branch');
    }
    if (result.status !== 0) {
      return result.stderr === '' ? 'git command failed' : result.stderr;
    }
    return result.stdout.trim() === (diverged ? '1\t1' : '0\t1')
      ? ''
      : 'wrong divergence';
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

function shellResult(directory: string, command: string, expected: string) {
  return new Promise<string>((resolveResult, reject) => {
    execFile(
      'zsh',
      ['-f', '-c', command],
      {
        cwd: directory,
        encoding: 'utf8',
        timeout: 10000,
        env: {
          NODE_ENV: 'test',
          PATH: join(directory, 'bin'),
          HOME: directory,
          GIT_CONFIG_NOSYSTEM: '1',
          GIT_ALLOW_PROTOCOL: 'file',
          base: 'http://fixture.invalid',
        },
      },
      (error, stdout, stderr) => {
        if (error?.killed === true || typeof error?.code === 'string') {
          reject(error);
        } else if (error !== null || stderr !== '') {
          resolveResult(
            stderr.trim() === '' ? 'command failed' : stderr.trim(),
          );
        } else {
          resolveResult(stdout.trimEnd() === expected ? '' : 'wrong output');
        }
      },
    );
  });
}

function lintResults(files: string[]) {
  if (files.length === 0) {
    return new Map<string, string>();
  }
  const result = spawnSync(
    'node_modules/.bin/oxlint',
    [
      '--type-aware',
      '--threads=1',
      '--deny-warnings',
      '--format=json',
      ...files,
    ],
    {
      encoding: 'utf8',
      env: { NODE_ENV: 'test', PATH: process.env.PATH, GOMAXPROCS: '2' },
      timeout: 90000,
    },
  );
  if (result.error !== undefined) {
    throw result.error;
  }
  const { diagnostics, number_of_files } = z
    .object({
      diagnostics: z.array(
        z.object({ filename: z.string(), code: z.string() }),
      ),
      number_of_files: z.number(),
    })
    .parse(JSON.parse(result.stdout));
  if (
    number_of_files !== files.length ||
    result.status !== (diagnostics.length === 0 ? 0 : 1)
  ) {
    throw new Error('Oxlint did not check every fixture');
  }
  const failures = new Map<string, string>();
  for (const { filename, code } of diagnostics) {
    const id = basename(filename, '.tsx');
    failures.set(id, [failures.get(id), code].join(' ').trim());
  }
  return failures;
}

export async function replay(trials: Trial[]) {
  // Keep the scratch tsconfig below the checkout for React and sharp resolution.
  const directory = resolve(mkdtempSync('agent-eval-'));
  try {
    await setup(directory);
    const results = new Map<string, string>();
    const files: string[] = [];
    async function run({ id, scenario, variant, example }: Trial) {
      if (scenario.kind === 'react') {
        const file = join(directory, id + '.tsx');
        writeFileSync(file, scenario.render(example, variant));
        files.push(file);
      } else if (scenario.kind === 'git') {
        results.set(id, gitResult(example, variant));
      } else {
        results.set(
          id,
          await shellResult(
            directory,
            example,
            variant ? scenario.variant.expected : scenario.expected,
          ),
        );
      }
    }
    // At most two small commands at once. Lint all TSX in one single-threaded pass.
    for (let i = 0; i < trials.length; i += 2) {
      await Promise.all(trials.slice(i, i + 2).map(run));
    }
    const lint = lintResults(files);
    for (const file of files) {
      const id = basename(file, '.tsx');
      results.set(id, lint.get(id) ?? '');
    }
    return results;
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
