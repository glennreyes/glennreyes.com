import type { Metadata } from 'next';

import { ArrowUpRight, Blocks, Shuffle } from 'lucide-react';

import { AgentSkills } from '@/components/agents/agent-skills';
import { SectionLink } from '@/components/site/section-link';
import { Page } from '@/components/ui/layout/page';
import { Link } from '@/components/ui/link/link';
import { SiteImage } from '@/components/ui/site-image';

export const metadata: Metadata = {
  title: 'Agents',
  description:
    'Try Glenn Reyes’s agent skills, adapt his prompts, remix the homepage and explore a live MCP server.',
};

const experiments = [
  {
    href: '/#remix',
    label: (
      <span>
        Remix<span className="@max-sm:sr-only"> my website</span>
      </span>
    ),
    icon: Shuffle,
  },
  { href: '/mcp/about#sandbox', label: 'MCP sandbox', icon: Blocks },
];

const resources = [
  {
    title: 'Notes on AI',
    links: [
      {
        href: '/posts/from-screens-to-intent',
        label: 'From Screens to Intent',
      },
      { href: '/posts/mcp-explained', label: 'What is MCP?' },
      { href: '/posts/ai-agents', label: 'Don’t Sleep on AI Coding Agents' },
    ],
  },
  {
    title: 'Talks & workshops',
    links: [
      { href: '/talks/ui-that-builds-itself', label: 'UI That Builds Itself' },
      {
        href: '/workshops/building-generative-ui-with-mcp-in-react',
        label: 'Building Generative UI with MCP in React',
      },
      {
        href: 'https://github.com/glennreyes/generative-ui-mcp-workshop',
        label: 'Workshop code on GitHub',
      },
    ],
  },
];

export default function AgentsPage() {
  return (
    <Page>
      <div className="grid grid-cols-[1fr_30%] items-center gap-y-4 sm:grid-cols-[3fr_2fr] sm:gap-x-6">
        <div className="max-w-xl sm:self-end">
          <Page.Header lead="I use coding agents to build this site. Try my prompts, remix the homepage or call my MCP server from your browser.">
            Agents.
          </Page.Header>
        </div>
        <SiteImage
          alt=""
          className="h-auto w-full max-w-80 scale-115 justify-self-center sm:row-span-2"
          height={360}
          src="/images/projects/agents.svg"
          width={640}
        />
        <div className="@container col-span-full flex flex-wrap gap-2 sm:col-span-1 sm:self-start">
          {experiments.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="hover:bg-accent inline-flex min-h-11 items-center gap-2 rounded-full border px-3 transition-colors"
            >
              <Icon
                aria-hidden="true"
                className="size-4 text-teal-700 dark:text-teal-300"
              />
              {label}
            </Link>
          ))}
        </div>
      </div>
      <AgentSkills />
      <div className="grid gap-8 border-t pt-6 md:grid-cols-2">
        {resources.map(({ title, links }) => (
          <section
            key={title}
            aria-label={title}
            className="grid content-start gap-2"
          >
            <h2 className="font-medium">{title}</h2>
            <ul className="text-muted-foreground">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <SectionLink href={href}>
                    {label}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="ml-2 size-4 shrink-0"
                    />
                  </SectionLink>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Page>
  );
}
