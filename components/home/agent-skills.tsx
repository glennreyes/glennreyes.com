import {
  ArrowUpRight,
  ChevronDown,
  Gauge,
  Keyboard,
  PenLine,
} from 'lucide-react';

import { InlineLink } from '@/components/ui/link/inline-link';
import { agentSkills } from '@/lib/site-content';

import { SkillPrompt } from './skill-prompt';

const icons = {
  'web-design-guidelines': Keyboard,
  'nextjs-performance': Gauge,
  'site-content': PenLine,
};

export function AgentSkills() {
  return (
    <section
      aria-labelledby="skills"
      className="grid min-w-0 gap-4 border-t pt-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="scroll-mt-28 font-medium" id="skills">
          My favorite agent skills
        </h2>
        <p className="text-muted-foreground text-pretty">
          Tweak an example and copy the prompt into your coding agent.
        </p>
      </div>
      <div className="grid min-w-0 gap-2">
        {agentSkills.map(
          ({ slug, title, story, href, action, prompt }, index) => {
            const Icon = icons[slug];
            return (
              <details
                key={slug}
                name="agent-skills"
                open={index === 0}
                className="group/skill min-w-0 rounded-xl border"
              >
                <summary className="hover:bg-accent flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:px-5 [&::-webkit-details-marker]:hidden">
                  <Icon
                    aria-hidden="true"
                    className="size-5 shrink-0 text-teal-700 dark:text-teal-300"
                  />
                  {title}
                  <ChevronDown
                    aria-hidden="true"
                    className="text-muted-foreground ml-auto size-5 shrink-0 group-open/skill:rotate-180 motion-safe:transition-transform"
                  />
                </summary>
                <div className="grid min-w-0 gap-4 px-4 pb-4 sm:px-5 sm:pb-5">
                  <p className="text-muted-foreground text-pretty">
                    {story}{' '}
                    <InlineLink
                      className="-my-2 inline-flex min-h-11 items-center gap-1"
                      href={href}
                      prefetch={false}
                    >
                      {action}
                      <ArrowUpRight aria-hidden="true" className="size-4" />
                    </InlineLink>
                  </p>
                  <SkillPrompt slug={slug} prompt={prompt} />
                </div>
              </details>
            );
          },
        )}
      </div>
    </section>
  );
}
