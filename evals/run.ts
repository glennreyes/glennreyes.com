import { readFileSync } from 'node:fs';

import type { Scenario } from './cases';
import { scenarios } from './cases';
import { evaluateChoices } from './claude';
import type { Trial } from './replay';
import { replay } from './replay';

function prepare(scenario: Scenario, example: string, variant: boolean) {
  if (scenario.kind !== 'shell' || !variant) {
    return example;
  }
  if (!example.includes(scenario.variant.from)) {
    throw new Error('Missing substitution in ' + scenario.name);
  }
  return example.replace(scenario.variant.from, scenario.variant.to);
}

const mode = process.argv[2] ?? '--compare';
if (
  !['--baseline', '--compare', '--prompts', '--claude'].includes(mode) ||
  process.argv.length > 3
) {
  throw new Error('Expected --baseline, --compare, --prompts or --claude');
}
const trials: Trial[] = [];
const pairs: [Trial, Trial][] = [];
for (const scenario of scenarios) {
  if (
    mode !== '--baseline' &&
    !readFileSync(scenario.source, 'utf8').includes(
      '`' + scenario.documented + '`',
    )
  ) {
    throw new Error(
      `The ${scenario.name} example in ${scenario.source} has changed. Review it before updating the fixture.`,
    );
  }
  for (const variant of [false, true]) {
    const id = scenario.name + (variant ? '-variant' : '-base');
    const before = {
      id: 'before-' + id,
      scenario,
      variant,
      example: prepare(scenario, scenario.original, variant),
    };
    trials.push(before);
    if (mode !== '--baseline') {
      const after = {
        id: 'after-' + id,
        scenario,
        variant,
        example: prepare(scenario, scenario.documented, variant),
      };
      trials.push(after);
      pairs.push([before, after]);
    }
  }
}

if (mode === '--prompts') {
  evaluateChoices(pairs, new Map(), true);
} else {
  const scores = await replay(trials);
  if (scores.size !== trials.length) {
    throw new Error('Missing or duplicate trial');
  }
  for (const trial of trials) {
    const result = scores.get(trial.id);
    const diagnostic = trial.scenario.diagnostic;
    const outcome =
      result === ''
        ? 'PASS'
        : result?.includes(diagnostic) === true
          ? diagnostic
          : 'unexpected failure';
    process.stdout.write(trial.id + ' ' + outcome + '\n');
    if (outcome !== (trial.id.startsWith('before-') ? diagnostic : 'PASS')) {
      process.exitCode = 1;
    }
  }
  for (const phase of mode === '--baseline'
    ? ['before']
    : ['before', 'after']) {
    for (const variant of [false, true]) {
      const group = trials.filter(
        (t) => t.id.startsWith(phase) && t.variant === variant,
      );
      const passes = group.filter((t) => scores.get(t.id) === '').length;
      process.stdout.write(
        `Replay ${phase} ${variant ? 'variants' : 'base'} ${passes}/${group.length}\n`,
      );
    }
  }
  if (mode === '--claude' && process.exitCode !== 1) {
    evaluateChoices(pairs, scores, false);
  }
}
