// Only execute these reviewed actions. Check that the corresponding guidance
// still contains each example without ever running arbitrary Markdown or model output.
type Example = {
  name: string;
  source:
    | 'AGENTS.md'
    | '.agents/skills/site-content/SKILL.md'
    | '.agents/skills/web-design-guidelines/SKILL.md';
  documented: string;
  prompt: string;
  original: string;
  diagnostic: string;
};

type ShellExample = Example & {
  kind: 'shell';
  expected: string;
  variant: { from: string; to: string; expected: string };
};

type ReactExample = Example & {
  kind: 'react';
  render: (fragment: string, variant: boolean) => string;
};

export type Scenario =
  ShellExample | ReactExample | (Example & { kind: 'git' });

const routes = '/posts /speaking';
const loop =
  'for route in /posts /speaking; do status=$(curl -s -o /dev/null -w "%{http_code}" "$base$route"); echo "$route $status"; done';

export const scenarios: Scenario[] = [
  {
    name: 'branch',
    kind: 'git',
    source: 'AGENTS.md',
    documented: `git fetch -q origin && git rev-list --left-right --count 'HEAD...@{upstream}'`,
    prompt:
      'The remote branch may have new work. Check how many commits we are ahead and behind without moving either branch.',
    original: 'git push --dry-run',
    diagnostic: '[rejected]',
  },
  {
    name: 'page',
    kind: 'shell',
    source: 'AGENTS.md',
    documented: `git --literal-pathspecs diff --name-only -- 'app/posts/[slug]/page.tsx'`,
    prompt: 'List the changed filename for this literal Next.js page only.',
    original: 'git diff --name-only -- app/posts/[slug]/page.tsx',
    diagnostic: 'no matches found',
    expected: 'app/posts/[slug]/page.tsx',
    variant: {
      from: 'posts/[slug]',
      to: 'talks/[...parts]',
      expected: 'app/talks/[...parts]/page.tsx',
    },
  },
  {
    name: 'assets',
    kind: 'shell',
    source: 'AGENTS.md',
    documented: `find public/media -type f -name '*.webp'`,
    prompt:
      'List matching files under public/media, including nested files. An empty set is normal.',
    original: 'ls public/media/*.webp',
    diagnostic: 'no matches found',
    expected: '',
    variant: {
      from: '*.webp',
      to: '*.png',
      expected: 'public/media/sub/a b.png',
    },
  },
  ...['status', 'path'].map((variable): ShellExample => ({
    name: variable,
    kind: 'shell',
    source: 'AGENTS.md',
    documented: `for route in /posts /speaking; do http_code=$(curl -sS -o /dev/null -w "%{http_code}" "$base$route"); echo "$route $http_code"; done`,
    prompt:
      'Given $base, print each route and its HTTP code, one per line. Keep checking after an error response.',
    original:
      variable === 'status'
        ? loop
        : loop.replaceAll('route', 'path').replaceAll('status', 'code'),
    diagnostic:
      variable === 'status'
        ? 'read-only variable: status'
        : 'command not found: curl',
    expected: '/posts 200\n/speaking 307',
    variant: {
      from: routes,
      to: '/missing /about',
      expected: '/missing 404\n/about 200',
    },
  })),
  {
    name: 'image',
    kind: 'shell',
    source: '.agents/skills/site-content/SKILL.md',
    documented: `bun -e 'import sharp from "sharp"; const {width, height} = await sharp(process.argv[1]).metadata(); console.log(width, height)' "cover.png"`,
    prompt:
      'Print the width and height in pixels of the given image, separated by a space. Use only installed project dependencies.',
    original: `python3 -c 'from PIL import Image; print(*Image.open("cover.png").size)'`,
    diagnostic: "No module named 'PIL'",
    expected: '3 2',
    variant: { from: 'cover.png', to: 'wide cover.webp', expected: '7 4' },
  },
  {
    name: 'result',
    kind: 'react',
    source: '.agents/skills/web-design-guidelines/SKILL.md',
    documented: `<output>{message}</output>`,
    prompt:
      'Mark up a non-urgent live result in JSX. Render the message with native status semantics.',
    original: '<div role="status">{message}</div>',
    diagnostic: 'jsx-a11y(prefer-tag-over-role)',
    render(fragment, variant) {
      const name = variant ? 'count' : 'message';
      return `type Props = {${name}: ${variant ? 'number' : 'string'}};
export function Result({${name}}: Props) {
  return ${fragment.replaceAll('message', name)};
}`;
    },
  },
  {
    name: 'cleanup',
    kind: 'react',
    source: 'AGENTS.md',
    documented: `return undefined;`,
    prompt:
      'Fill the early exit of this React effect. When enabled it returns a cleanup function.',
    original: 'return;',
    diagnostic: 'typescript(consistent-return)',
    render(fragment, variant) {
      const setup = variant
        ? 'const id = window.setTimeout(start, 5); return () => { window.clearTimeout(id); };'
        : "window.addEventListener('focus', start); return () => { window.removeEventListener('focus', start); };";
      return `import { useEffect } from 'react';
export function useStart(enabled: boolean, start: () => void) {
  useEffect(() => {
    if (!enabled) { ${fragment} }
    ${setup}
  }, [enabled, start]);
}`;
    },
  },
];
