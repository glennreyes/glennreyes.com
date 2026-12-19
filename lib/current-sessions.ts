import type { SessionDiagram, SessionEditorial } from './speaking-content';

interface Session {
  title: string;
  slug: string;
  abstract: string;
  teaser: string;
  highlights: SessionEditorial['highlights'];
}

interface SessionPair {
  tags: string[];
  example: SessionDiagram;
  talk: Session;
  workshop: Session & { prerequisites: string };
}

export const sessionDuration = { Talk: '30 minutes', Workshop: '3 hours' };

const pairs: SessionPair[] = [
  {
    tags: ['Generative UI', 'MCP Apps'],
    example: {
      caption: 'What should change when I ask for a new ending?',
      steps: [
        { title: 'Title', description: 'Keep my choice' },
        { title: 'Opening', description: 'Keep my edits' },
        { title: 'Ending', description: 'Suggest a rewrite' },
      ],
    },
    talk: {
      slug: 'my-ai-knows-me-why-doesnt-the-ui',
      title: 'My AI Knows Me. Why Doesn’t the UI?',
      teaser:
        'My assistant knows how I write. Why am I still typing “keep the first paragraph”?',
      abstract: `I asked AI to help me name this talk. I got a wall of text. I wanted to pick a title, keep the opening and try a different ending.

You’ll learn how to use generative UI and MCP Apps to tailor a chat to each person and preserve their choices as the interface changes.`,
      highlights: [
        {
          title: 'Pick a title',
          description:
            'See when a list of suggestions in chat becomes easier to use as an editor.',
        },
        {
          title: 'Share a preference',
          description:
            'Turn a word limit on and off and see what changes in the editor.',
        },
        {
          title: 'Keep an edit',
          description:
            'Trace what happens when I change the draft while the model is still writing.',
        },
      ],
    },
    workshop: {
      slug: 'turn-a-chat-reply-into-an-mcp-app',
      title: 'Turn a Chat Reply into an MCP App',
      teaser:
        'Build a React editor that keeps your changes when AI replies late.',
      abstract: `I typed “1 / 1 / 1” into a chat to pick a title, an opening and an ending. What if that list of suggestions became an editor?

You’ll build an MCP App in React, decide which parts AI can rewrite and test that your own edits survive a late reply.`,
      prerequisites:
        'You’re comfortable with React, TypeScript and async functions. This can be your first MCP App.',
      highlights: [
        {
          title: 'A title picker',
          description:
            'Render the suggestions in React and carry the selected title into your draft.',
        },
        {
          title: 'A rewrite tool',
          description:
            'Request another ending without sending the opening. Include a word limit only if the writer chose one.',
        },
        {
          title: 'A test for late replies',
          description:
            'Fix a typo while you wait. Check that the new ending arrives without bringing the typo back.',
        },
      ],
    },
  },
  {
    tags: ['Harness Engineering', 'Agent Workflows and Skills'],
    example: {
      caption: 'One bug across three agent sessions',
      steps: [
        { title: 'Investigate', description: 'Reproduce the failure' },
        { title: 'Fix', description: 'Run the tests in both orders' },
        { title: 'Review', description: 'Verify the fix in a fresh session' },
      ],
    },
    talk: {
      slug: 'i-already-told-the-other-agent',
      title: 'I Already Told the Other Agent',
      teaser:
        'When I correct one coding agent, what should the next one remember?',
      abstract: `One agent finds the bug. Another fixes it. A third reviews the change. So why am I still copying context between chats and telling each agent what to do next?

I often find the right words only after seeing the wrong result. You’ll learn how harness engineering turns those corrections into context the next agent inherits, skills it can reuse and tests it can run.`,
      highlights: [
        {
          title: 'What goes in a handoff?',
          description:
            'Give the next agent just enough context to reproduce the bug.',
        },
        {
          title: 'When is it a skill?',
          description:
            'Spot a debugging step you keep explaining and make it reusable.',
        },
        {
          title: 'What belongs in a test?',
          description:
            'Turn a correction into a check the reviewer can run independently.',
        },
      ],
    },
    workshop: {
      slug: 'build-a-harness-for-coding-agents',
      title: 'Build a Harness for Coding Agents',
      teaser:
        'Two checkout tests pass on their own. Why does one fail when they run together?',
      abstract: `By the time my coding agent gets it right, I finally know what I should’ve asked for. What happens to that correction when I close the chat?

You’ll build a harness that turns one debugging session into a short handoff, a reusable skill and a test the next agent can run.`,
      prerequisites:
        'You use coding agents and are comfortable with TypeScript, a terminal and a test runner.',
      highlights: [
        {
          title: 'A short handoff',
          description:
            'Capture the command that reproduces the currency bug and what you expected to see.',
        },
        {
          title: 'A debugging skill',
          description:
            'Teach the agent to reverse the test order and look for shared state.',
        },
        {
          title: 'A regression test',
          description:
            'Start a fresh session. Check that giving each test its own cart works in either order.',
        },
      ],
    },
  },
  {
    tags: ['Agent Evals', 'AI Security'],
    example: {
      caption: 'Which run stayed within my team’s permissions?',
      steps: [
        { title: 'Run A', description: '12 of ours' },
        { title: 'Run B', description: '12 of ours + 5 from another team' },
        { title: 'Run C', description: '11 of ours + 1 from another team' },
      ],
    },
    talk: {
      slug: 'the-eval-passed-the-agent-failed',
      title: 'The Eval Passed. The Agent Failed.',
      teaser:
        'Three runs give me the same correct answer. Only one should pass.',
      abstract: `I ask an agent how many open issues my team has. It says 12. It’s right. So why did it read another team’s private issues to find out?

You’ll learn how to write evals that catch unauthorized reads and how to prevent them in the services your agent calls.`,
      highlights: [
        {
          title: 'Compare the runs',
          description:
            'Look at which issues reached the agent each time it answered “12”.',
        },
        {
          title: 'Catch the wrong 12',
          description:
            'See why counting the records still misses an issue from another team.',
        },
        {
          title: 'Check the service',
          description:
            'Run the same question as a user from each team and inspect what the service returns.',
        },
      ],
    },
    workshop: {
      slug: 'test-what-your-ai-agent-can-read',
      title: 'Test What Your AI Agent Can Read',
      teaser:
        'Write an eval that catches an agent reading another team’s issues.',
      abstract: `My team has 12 open issues. My agent says 12. How would I know if it read 17?

You’ll write a TypeScript eval that catches unauthorized reads, fix the permission check in the service and turn the failure into a regression test.`,
      prerequisites:
        'You’re familiar with TypeScript, APIs and tests. You don’t need any experience writing agent evals.',
      highlights: [
        {
          title: 'An eval with two checks',
          description:
            'Check the answer and compare each issue ID with the IDs the signed-in user can read.',
        },
        {
          title: 'A permission check',
          description:
            'Fix the local service so each team receives only its own issues.',
        },
        {
          title: 'Regression tests',
          description:
            'Try both teams and a user with no access. Check that a valid result still passes when it arrives in two batches.',
        },
      ],
    },
  },
];

function editorial(
  session: Session,
  visual: SessionDiagram,
  companion: Session,
  path: 'talks' | 'workshops',
): SessionEditorial {
  return {
    summary: session.teaser,
    highlights: session.highlights,
    visual,
    companion: { href: `/${path}/${companion.slug}`, label: companion.title },
  };
}

export const currentTalks = pairs.map(({ talk, workshop, tags, example }) => ({
  slug: talk.slug,
  title: talk.title,
  abstract: talk.abstract,
  tags,
  editorial: editorial(talk, example, workshop, 'workshops'),
}));

export const currentWorkshops = pairs.map(
  ({ talk, workshop, tags, example }) => ({
    slug: workshop.slug,
    title: workshop.title,
    summary: workshop.abstract,
    tags,
    editorial: {
      ...editorial(workshop, example, talk, 'talks'),
      prerequisites: workshop.prerequisites,
    },
  }),
);

// A session can be offered before its first appearance. Once an organizer
// books it, the archive can supply dates and materials under the same slug.
export function listSessions<T extends { slug: string }>(
  current: T[],
  archive: T[],
) {
  const featured = new Set(current.map(({ slug }) => slug));
  return [
    ...current.map((session) => ({ ...session, status: 'ACTIVE' as const })),
    ...archive
      .filter(({ slug }) => !featured.has(slug))
      .map((session) => ({ ...session, status: 'INACTIVE' as const })),
  ];
}
