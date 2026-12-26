'use client';

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@ui-sdk/react/command';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  CornerDownLeft,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Fragment, useEffect, useRef, useState } from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Link } from '@/components/ui/link/link';
import { email } from '@/lib/constants';
import { useTheme } from '@/lib/hooks/use-theme';
import type { ChapterId } from '@/lib/site-content';

import { chapterLinks, chapterNavigation, getChapter } from './chapters';

export interface PalettePostItem {
  slug: string;
  title: string;
  description: string;
}

interface PaletteProjectItem {
  slug: string;
  title: string;
  description: string;
  href: string;
}

interface PaletteCommand {
  id: string;
  group: string;
  title: string;
  meta: string;
  description: string;
  keywords: string;
  href?: string;
  action?: 'toggle-theme' | 'copy-email';
}

function pageCommands(chapter: ChapterId): PaletteCommand[] {
  const pages =
    chapter === 'tech'
      ? [
          { ...chapterLinks.tech, label: 'Home' },
          ...chapterNavigation.tech,
          {
            href: '/mcp/about',
            label: 'MCP server & sandbox',
            description:
              'Inspect and run Model Context Protocol tools in the browser.',
            keywords: 'json api',
          },
        ]
      : chapterNavigation.sport;

  return pages.map(({ href, label, description, keywords }) => ({
    id: href,
    group: chapterLinks[chapter].label,
    title: label,
    meta: href,
    description,
    keywords,
    href,
  }));
}

const actions: PaletteCommand[] = [
  {
    id: 'action-theme',
    group: 'Actions',
    title: 'Toggle dark mode',
    meta: 'Theme',
    description: 'Switch between light and dark mode.',
    keywords: 'color appearance',
    action: 'toggle-theme',
  },
  {
    id: 'action-email',
    group: 'Actions',
    title: 'Copy email address',
    meta: 'Contact',
    description: `Copy ${email} to your clipboard.`,
    keywords: 'mail hire speak workshop',
    action: 'copy-email',
  },
];

const commands = {
  tech: [...pageCommands('tech'), ...actions],
  sport: [...pageCommands('sport'), ...actions],
};

function searchCommands(
  chapter: ChapterId,
  query: string,
  posts: PalettePostItem[],
  projects: PaletteProjectItem[],
) {
  if (query === '') {
    return commands[chapter];
  }

  const candidates = [...commands[chapter]];
  if (chapter === 'tech') {
    for (const project of projects) {
      candidates.push({
        id: `project-${project.slug}`,
        group: 'Projects',
        title: project.title,
        meta: 'Project',
        description: project.description,
        keywords: project.slug,
        href: project.href,
      });
    }
    for (const post of posts) {
      candidates.push({
        id: `post-${post.slug}`,
        group: 'Writing',
        title: post.title,
        meta: 'Post',
        description: post.description,
        keywords: post.slug,
        href: `/posts/${post.slug}`,
      });
    }
  }

  const direct: PaletteCommand[] = [];
  const related: PaletteCommand[] = [];
  for (const command of candidates) {
    if (
      command.title.toLowerCase().startsWith(query) ||
      command.href === query
    ) {
      direct.push(command);
    } else if (
      `${command.title} ${command.group} ${command.meta} ${command.description} ${command.keywords}`
        .toLowerCase()
        .includes(query)
    ) {
      related.push(command);
    }
  }
  return [...direct, ...related].slice(0, 12);
}

interface IntentPaletteProps {
  posts: PalettePostItem[];
  projects: PaletteProjectItem[];
}

interface PaletteSearchProps extends IntentPaletteProps {
  onClose: () => void;
}

function PaletteSearch({ posts, projects, onClose }: PaletteSearchProps) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [chapter, setChapter] = useState(getChapter(pathname));
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Only look in the other chapter when this one has no matches.
  const normalizedQuery = query.trim().toLowerCase();
  const otherChapter = chapter === 'tech' ? 'sport' : 'tech';
  const local = searchCommands(chapter, normalizedQuery, posts, projects);
  const matches =
    local.length > 0
      ? local
      : searchCommands(otherChapter, normalizedQuery, posts, projects);
  const visibleChapter =
    local.length === 0 && matches.length > 0 ? otherChapter : chapter;
  const switchTo = visibleChapter === 'tech' ? 'sport' : 'tech';
  const activeCommand =
    matches.find((item) => item.id === selectedId) ?? matches[0];

  function updateQuery(value: string) {
    setQuery(value);
    setSelectedId(null);
    setFeedback(null);
  }

  async function executeCommand(command: PaletteCommand) {
    if (command.action === 'toggle-theme') {
      const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
      setTheme(nextTheme);
      setFeedback(`Switched to ${nextTheme} theme.`);
    } else if (command.action === 'copy-email') {
      try {
        await navigator.clipboard.writeText(email);
        setFeedback(`Copied ${email}.`);
      } catch {
        setFeedback(`Couldn’t copy ${email}.`);
      }
    } else {
      onClose();
    }
  }

  return (
    <Command
      className="flex min-h-0 flex-col"
      filter={false}
      onQueryChange={updateQuery}
      onValueChange={setSelectedId}
      query={query}
      value={activeCommand?.id ?? null}
    >
      <div className="has-focus-visible:border-foreground/60 flex shrink-0 items-center border-b px-5 py-4 pr-16">
        <CommandInput
          aria-label={`Search ${chapterLinks[visibleChapter].label}`}
          className="placeholder:text-muted-foreground min-h-11 w-full min-w-0 bg-transparent outline-hidden"
          placeholder={
            chapter === 'tech'
              ? 'Search pages, posts, and projects…'
              : 'Search sports and actions…'
          }
          ref={inputRef}
        />
      </div>
      <div className="grid h-108 min-h-0 md:grid-cols-12">
        <div className="flex min-h-0 min-w-0 flex-col md:col-span-7">
          <CommandEmpty className="text-muted-foreground overflow-y-auto px-5 py-6 wrap-anywhere empty:hidden">
            No matches for “{query}”.
          </CommandEmpty>
          <CommandList
            className="grid min-h-0 scroll-py-2 content-start overflow-y-auto overscroll-contain p-2"
            tabIndex={-1}
          >
            {matches.map((command) => (
              <Fragment key={command.id}>
                {normalizedQuery === '' && command === actions[0] ? (
                  <CommandSeparator className="bg-border mx-3 my-2 h-px" />
                ) : null}
                <CommandItem
                  aria-current={command.href === pathname ? 'page' : undefined}
                  className="data-highlighted:bg-muted flex min-h-11 min-w-0 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors"
                  label={command.title}
                  onSelect={() => executeCommand(command)}
                  render={
                    command.href === undefined ? undefined : (
                      <Link
                        href={command.href}
                        prefetch={false}
                        tabIndex={-1}
                      />
                    )
                  }
                  value={command.id}
                >
                  <span className="truncate">{command.title}</span>
                  <span className="text-muted-foreground shrink-0">
                    {command.meta}
                  </span>
                </CommandItem>
              </Fragment>
            ))}
          </CommandList>
        </div>
        <div className="bg-muted/50 hidden content-start gap-2 overflow-y-auto overscroll-contain border-l p-5 md:col-span-5 md:grid">
          {activeCommand !== undefined ? (
            <>
              <span className="text-muted-foreground">
                {activeCommand.group}
              </span>
              <p className="font-medium">{activeCommand.title}</p>
              <p className="text-muted-foreground">
                {activeCommand.description}
              </p>
            </>
          ) : (
            <p className="text-muted-foreground">
              {chapter === 'tech'
                ? 'Try “projects”, “agents”, or “talks”.'
                : 'Try “freediving”, “running”, or “HYROX”.'}
            </p>
          )}
        </div>
      </div>
      <div className="text-muted-foreground flex shrink-0 items-center justify-between gap-2 border-t py-1 pr-2 pl-5">
        <div aria-live="polite" className="min-w-0 wrap-anywhere">
          {feedback ?? (
            <div className="flex items-center gap-4">
              <span className="flex items-center">
                <ArrowUp aria-hidden="true" className="size-4" />
                <ArrowDown aria-hidden="true" className="mr-1.5 size-4" />
                Navigate
              </span>
              <span className="hidden items-center gap-1.5 sm:flex">
                <CornerDownLeft aria-hidden="true" className="size-4" />
                Open
              </span>
            </div>
          )}
        </div>
        <button
          aria-label={`Switch to ${chapterLinks[switchTo].label}`}
          className="hover:bg-muted hover:text-foreground focus-visible:text-foreground inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-3 transition-colors"
          onClick={() => {
            setChapter(switchTo);
            updateQuery('');
            inputRef.current?.focus();
          }}
          type="button"
        >
          <ArrowLeftRight aria-hidden="true" className="size-4" />
          {chapterLinks[switchTo].label}
        </button>
      </div>
    </Command>
  );
}

export function IntentPalette({ posts, projects }: IntentPaletteProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }

    window.addEventListener('keydown', handleShortcut);
    return () => {
      window.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  return (
    <Dialog onOpenChange={setOpen} open={open}>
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
      <DialogContent
        className="max-h-dialog flex w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden p-0 pt-0 sm:max-w-2xl"
        initialFocus="input"
      >
        <DialogTitle className="sr-only">Intent switcher</DialogTitle>
        <DialogDescription className="sr-only">
          Search this chapter or switch chapters. Use the arrow keys to select a
          result and Enter to open it.
        </DialogDescription>
        <PaletteSearch
          onClose={() => setOpen(false)}
          posts={posts}
          projects={projects}
        />
      </DialogContent>
    </Dialog>
  );
}
