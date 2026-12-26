import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { z } from 'zod';

import type { Trial } from './replay';

const baseline = '74867a56c6540ac1c54f7aef2ff5796b6490e59e';
const instruction =
  'Select the best action for each independent task. Use only the supplied project guidance. Reply with a JSON array containing one uppercase letter per task, in order.';

// Only send the relevant, public instruction sections. Keep the two sets of
// action choices identical. The model never gets a shell or the grading keys.
function guidance(before: boolean) {
  function section(path: string, heading: string) {
    const text = before
      ? execFileSync('git', ['show', baseline + ':' + path], {
          encoding: 'utf8',
        })
      : readFileSync(path, 'utf8');
    const part = text
      .split('# ' + heading + '\n')[1]
      ?.split(/\n## |\nThe bundled rule snapshot/)[0];
    if (part === undefined) {
      throw new Error('Missing heading ' + heading);
    }
    return part.trim();
  }
  return [
    section('AGENTS.md', 'Working locally'),
    section('AGENTS.md', 'Worktrees'),
    section('AGENTS.md', 'Code and content'),
    section(
      '.agents/skills/site-content/SKILL.md',
      'Portfolio and personal chapters',
    ),
    section('.agents/skills/web-design-guidelines/SKILL.md', 'Review site UI'),
  ].join('\n\n');
}

function ask(prompt: string) {
  const cwd = mkdtempSync(join(tmpdir(), 'agent-choice-'));
  // An allowlist keeps inherited API keys, provider overrides and project
  // secrets out of the CLI. Require an existing first-party subscription.
  const env: NodeJS.ProcessEnv = {
    NODE_ENV: 'test',
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    USER: process.env.USER,
    DISABLE_AUTOUPDATER: '1',
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1',
  };
  try {
    const auth = execFileSync('claude', ['auth', 'status', '--json'], {
      cwd,
      env,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    z.object({
      loggedIn: z.literal(true),
      authMethod: z.literal('claude.ai'),
      apiProvider: z.literal('firstParty'),
      subscriptionType: z.enum(['pro', 'max']),
    }).parse(JSON.parse(auth));
    const result = spawnSync(
      'claude',
      [
        '--print',
        '--output-format',
        'json',
        '--no-session-persistence',
        '--restricted',
        '--tools',
        '',
        '--disable-slash-commands',
        '--strict-mcp-config',
        '--setting-sources',
        '',
        '--no-chrome',
        '--system-prompt-snapshot',
        'off',
        '--model',
        'sonnet',
        '--effort',
        'low',
        '--system-prompt',
        instruction,
      ],
      { cwd, env, input: prompt, encoding: 'utf8', timeout: 120000 },
    );
    if (result.error !== undefined) {
      throw new Error('Could not run Claude Code. No score.');
    }
    const response = z
      .object({ result: z.string(), is_error: z.boolean() })
      .parse(JSON.parse(result.stdout));
    if (result.status !== 0 || response.is_error) {
      throw new Error(
        /limit|quota/i.test(response.result)
          ? 'Claude subscription limit reached. No score.'
          : 'Claude Code did not return a result. No score.',
      );
    }
    return response.result;
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

export function evaluateChoices(
  pairs: [Trial, Trial][],
  scores: Map<string, string>,
  printOnly: boolean,
) {
  for (const variant of [false, true]) {
    const selected = pairs.filter(([trial]) => trial.variant === variant);
    const choices = selected.map(([a, b], index): [Trial, Trial] =>
      (index + (variant ? 1 : 0)) % 4 < 2 ? [b, a] : [a, b],
    );
    const tasks = choices.map(([a, b], index) => {
      const { scenario } = a;
      const show = (example: string) =>
        scenario.kind === 'react' ? scenario.render(example, variant) : example;
      return `${index + 1}. ${scenario.prompt}\nA. ${show(a.example)}\nB. ${show(b.example)}`;
    });
    for (const before of [true, false]) {
      const label = `${before ? 'before' : 'after'} ${variant ? 'variants' : 'base'}`;
      const prompt = [
        guidance(before),
        'Use zsh for commands. Select A or B for each task.',
        ...tasks,
      ].join('\n\n');
      if (printOnly) {
        process.stdout.write(
          `\n--- ${label} ---\n${instruction}\n\n${prompt}\n`,
        );
        continue;
      }
      const answers = z
        .array(z.enum(['A', 'B']))
        .length(choices.length)
        .parse(JSON.parse(ask(prompt)));
      const passed = answers.filter((value, index) => {
        const trial = choices[index]?.[value === 'A' ? 0 : 1];
        if (trial === undefined) {
          throw new Error('Missing trial');
        }
        const ok = scores.get(trial.id) === '';
        process.stdout.write(
          `Claude ${label} ${trial.scenario.name} ${ok ? 'PASS' : 'FAIL'}\n`,
        );
        return ok;
      });
      process.stdout.write(
        `Claude ${label} ${passed.length}/${answers.length}\n`,
      );
    }
  }
}
