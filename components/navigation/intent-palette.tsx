'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { email } from '@/lib/constants';
import { useTheme } from '@/lib/hooks/use-theme';
import { projects } from '@/lib/site-content';
import { cn } from '@/lib/utils';

export interface PalettePostItem {
  slug: string;
  title: string;
  description: string;
}

interface PaletteCommand {
  id: string;
  group: string;
  title: string;
  meta: string;
  description: string;
  keywords: string;
  href?: string;
  external?: boolean;
  action?: 'toggle-theme' | 'copy-email';
}

const staticCommands: readonly PaletteCommand[] = [
  {
    id: 'chapter-tech',
    group: 'Chapters',
    title: 'Tech',
    meta: '/',
    description:
      'Software engineering, AI agent workflows, writing, speaking, and workshops.',
    keywords: 'tech home software engineering ai code portfolio',
    href: '/',
  },
  {
    id: 'chapter-sport',
    group: 'Chapters',
    title: 'Sports',
    meta: '/sport',
    description: 'Freediving, running, HYROX, and everyday training sessions.',
    keywords: 'sports sport freediving running fitness marathon hyrox strava',
    href: '/sport',
  },
  {
    id: 'sport-freediving',
    group: 'Sports',
    title: 'Freediving & Breath Work',
    meta: '/freediving',
    description:
      'Quiet, depth, and guided breath work cadences, CO2 tables, and static holds.',
    keywords: 'sports freediving dive water breath work apnea co2 table static',
    href: '/freediving',
  },
  {
    id: 'sport-running',
    group: 'Sports',
    title: 'Running & VCM 2027',
    meta: '/sport/running',
    description:
      'BIM 2026 half marathon, Vienna City Marathon 2027 build, and running journal.',
    keywords: 'sports running marathon vcm bim garmin health journal pace',
    href: '/sport/running',
  },
  {
    id: 'sport-hyrox',
    group: 'Sports',
    title: 'HYROX 8-station ledger',
    meta: '/sport/hyrox',
    description:
      'Barcelona Doubles Mixed 1:27:56 splits and next race station targets.',
    keywords: 'sports hyrox barcelona doubles mixed strength sled splits',
    href: '/sport/hyrox',
  },
  {
    id: 'tech-agents',
    group: 'Tech',
    title: 'Agents',
    meta: '/agents',
    description:
      'My favorite agent skills, editable prompts and AI experiments.',
    keywords:
      'ai agent skills prompts workflows remix mcp generative ui interfaces intent',
    href: '/agents',
  },
  {
    id: 'tech-mcp',
    group: 'Tech',
    title: 'MCP server & sandbox',
    meta: '/mcp/about',
    description:
      'Inspect and invoke live Model Context Protocol tools in the browser.',
    keywords: 'mcp server tools sandbox json api',
    href: '/mcp/about',
  },
  {
    id: 'tech-speaking',
    group: 'Tech',
    title: 'Speaking, talks & workshops',
    meta: '/speaking',
    description: 'Conference talks, hands-on workshops, and event appearances.',
    keywords: 'speaking talks workshops conferences appearances',
    href: '/speaking',
  },
  {
    id: 'tech-about',
    group: 'Tech',
    title: 'About & Now',
    meta: '/about',
    description:
      'Background, what I am focused on right now, and ways to get in touch.',
    keywords: 'about now bio vienna contact',
    href: '/about',
  },
  {
    id: 'action-theme',
    group: 'Actions',
    title: 'Toggle light / dark theme',
    meta: 'Theme',
    description: 'Switch between light and dark monochrome palettes.',
    keywords: 'theme dark light color mode appearance',
    action: 'toggle-theme',
  },
  {
    id: 'action-email',
    group: 'Actions',
    title: `Copy ${email}`,
    meta: 'Contact',
    description: 'Copy my email address to your clipboard.',
    keywords: 'email contact mail hire speak workshop',
    action: 'copy-email',
  },
];

interface IntentPaletteProps {
  posts: PalettePostItem[];
}

export function IntentPalette({ posts }: IntentPaletteProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const allCommands: PaletteCommand[] = [
    ...staticCommands,
    ...projects.map((project) => ({
      id: `project-${project.slug}`,
      group: 'Projects',
      title: project.title,
      meta: 'Project',
      description: project.description,
      keywords: `project ${project.title} ${project.description}`,
      href: project.href,
      external: project.href.startsWith('http'),
    })),
    ...posts.map((post) => ({
      id: `post-${post.slug}`,
      group: 'Writing',
      title: post.title,
      meta: 'Post',
      description: post.description,
      keywords: `post writing ${post.title} ${post.description} ${post.slug}`,
      href: `/posts/${post.slug}`,
    })),
  ];

  const normalizedQuery = query.trim().toLowerCase();
  const matches =
    normalizedQuery.length === 0
      ? allCommands.slice(0, 12)
      : allCommands
          .filter((command) =>
            `${command.title} ${command.group} ${command.meta} ${command.description} ${command.keywords}`
              .toLowerCase()
              .includes(normalizedQuery),
          )
          .slice(0, 12);

  const clampedIndex =
    matches.length === 0 ? 0 : Math.min(selectedIndex, matches.length - 1);
  const activeCommand = matches[clampedIndex];

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      setQuery('');
      setSelectedIndex(0);
      setFeedback(null);
      window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((current) => {
          const next = !current;
          if (next) {
            setQuery('');
            setSelectedIndex(0);
            setFeedback(null);
            window.requestAnimationFrame(() => {
              inputRef.current?.focus();
            });
          }
          return next;
        });
      }
    }

    window.addEventListener('keydown', handleShortcut);
    return () => {
      window.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  function executeCommand(command: PaletteCommand) {
    if (command.action === 'toggle-theme') {
      const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
      setTheme(nextTheme);
      setFeedback(`Switched to ${nextTheme} theme.`);
      return;
    }

    if (command.action === 'copy-email') {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard !== undefined
      ) {
        void navigator.clipboard.writeText(email).catch(() => {});
      }
      setFeedback(`Copied ${email}.`);
      return;
    }

    if (command.href !== undefined) {
      setOpen(false);
      if (command.external === true) {
        window.open(command.href, '_blank', 'noopener,noreferrer');
      } else {
        router.push(command.href);
      }
    }
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (matches.length === 0) {
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((current) => (current + 1) % matches.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex(
        (current) => (current - 1 + matches.length) % matches.length,
      );
    } else if (event.key === 'Enter' && activeCommand !== undefined) {
      event.preventDefault();
      executeCommand(activeCommand);
    }
  }

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      <DialogTrigger
        className="group pressable hidden min-h-11 items-center rounded-full px-1 lg:inline-flex"
        title="Open command palette (⌘K)"
        type="button"
      >
        <kbd className="bg-foreground/5 text-muted-foreground group-hover:bg-foreground/10 group-hover:text-foreground group-focus-visible:bg-foreground group-focus-visible:text-background rounded-full px-2.5 py-0.5 font-sans text-xs tracking-wide transition-colors">
          ⌘K
        </kbd>
        <span className="sr-only"> Open command palette</span>
      </DialogTrigger>
      <DialogContent className="max-h-dialog gap-0 overflow-hidden p-0 pt-0 sm:max-w-2xl">
        <DialogTitle className="sr-only">Intent switcher</DialogTitle>
        <DialogDescription className="sr-only">
          Jump to any chapter, search posts and projects, or run an action.
        </DialogDescription>
        <div className="has-focus-visible:border-foreground/60 flex items-center gap-3 border-b px-5 py-3 pr-16">
          <input
            aria-label="Jump to chapter, post, or action"
            className="placeholder:text-muted-foreground min-h-11 w-full bg-transparent outline-hidden"
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
              setFeedback(null);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Switch chapter, search writing, or run an action…"
            ref={inputRef}
            type="search"
            value={query}
          />
        </div>

        <div className="grid max-h-96 md:grid-cols-12">
          <ul
            aria-label="Matching destinations"
            className="grid content-start gap-1 overflow-y-auto p-2 md:col-span-7"
          >
            {matches.length === 0 ? (
              <li className="text-muted-foreground px-3 py-6">
                No matches for “{query}”. Try freediving, hyrox, or mcp.
              </li>
            ) : (
              matches.map((command, index) => {
                const selected = index === clampedIndex;
                return (
                  <li key={command.id}>
                    <button
                      aria-current={selected ? 'true' : undefined}
                      className={cn(
                        'flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors',
                        selected ? 'bg-muted' : 'hover:bg-muted/70',
                      )}
                      onClick={() => {
                        executeCommand(command);
                      }}
                      onMouseEnter={() => {
                        setSelectedIndex(index);
                      }}
                      type="button"
                    >
                      <span className="truncate">{command.title}</span>
                      <span className="text-muted-foreground shrink-0">
                        {command.meta}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>

          <div className="bg-muted/50 hidden flex-col justify-between gap-4 border-l p-5 md:col-span-5 md:flex">
            {activeCommand !== undefined ? (
              <div className="grid gap-2">
                <span className="text-muted-foreground">
                  {activeCommand.group}
                </span>
                <p className="font-medium">{activeCommand.title}</p>
                <p className="text-muted-foreground">
                  {activeCommand.description}
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground">
                Search across Tech and Sports.
              </p>
            )}
            <p className="text-muted-foreground">
              {feedback ?? 'Use ↑↓ and Enter to jump.'}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
