'use client';

import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import type { AgentSkill } from '@/lib/site-content';

import { Link } from '@/components/ui/link/link';

type SkillPromptProps = Pick<AgentSkill, 'slug' | 'prompt'>;

export function SkillPrompt({ slug, prompt }: SkillPromptProps) {
  const { label, example, before, after } = prompt;
  const [value, setValue] = useState(example);
  const [status, setStatus] = useState<'copied' | 'manual' | null>(null);
  const preview = useRef<HTMLParagraphElement>(null);
  const subject = value.trim() || example;
  const copied = status === 'copied';

  useEffect(() => {
    if (!copied) {
      return undefined;
    }
    const timer = window.setTimeout(() => setStatus(null), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(before + subject + after);
      setStatus('copied');
    } catch {
      if (preview.current !== null) {
        window.getSelection()?.selectAllChildren(preview.current);
      }
      setStatus('manual');
    }
  }

  return (
    <>
      <label className="flex min-w-0 items-center gap-3">
        {label}
        <input
          autoComplete="off"
          className="bg-background placeholder:text-muted-foreground min-h-11 min-w-0 flex-1 rounded-lg border px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          maxLength={120}
          name={slug}
          onChange={(event) => {
            setValue(event.target.value);
            setStatus(null);
          }}
          onFocus={(event) => {
            if (value === example) {
              event.currentTarget.select();
            }
          }}
          placeholder={example}
          spellCheck={slug !== 'nextjs-performance'}
          value={value}
        />
      </label>
      <p
        className="bg-muted/60 rounded-lg p-4 wrap-anywhere whitespace-pre-wrap"
        ref={preview}
      >
        {before}
        <span className="font-medium text-teal-800 dark:text-teal-300">
          {subject}
        </span>
        {after}
      </p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button
          className="bg-foreground text-background inline-flex min-h-11 min-w-38 items-center justify-center gap-2 rounded-lg px-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          onClick={copyPrompt}
          type="button"
        >
          {copied ? (
            <Check aria-hidden="true" className="size-4" />
          ) : (
            <Copy aria-hidden="true" className="size-4" />
          )}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy prompt'}</span>
        </button>
        <Link
          aria-label={`View ${slug}/SKILL.md on GitHub`}
          className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1 font-mono transition-colors"
          href={`https://github.com/glennreyes/glennreyes.com/blob/main/.agents/skills/${slug}/SKILL.md`}
        >
          <span>
            <span className="hidden sm:inline">{slug}/</span>SKILL.md
          </span>
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
        {status === 'manual' && (
          <output>Copy the selected prompt manually.</output>
        )}
      </div>
    </>
  );
}
