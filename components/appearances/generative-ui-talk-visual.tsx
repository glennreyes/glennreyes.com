import { ArrowDown, LayoutList, Table2 } from 'lucide-react';

export function GenerativeUITalkVisual() {
  return (
    <figure className="flex flex-col items-center justify-center gap-3 bg-teal-50/80 p-5 text-teal-950 sm:p-8 dark:bg-teal-950/45 dark:text-teal-50">
      <div className="w-full max-w-md rounded-2xl border border-teal-800/20 bg-white px-4 py-3 dark:border-teal-100/20 dark:bg-black">
        <p className="text-teal-800 dark:text-teal-300">Prompt</p>
        <p className="font-medium">Show me my project status.</p>
      </div>
      <ArrowDown
        aria-hidden
        className="size-4 text-teal-800 dark:text-teal-300"
      />
      <div className="grid w-full max-w-md grid-cols-2 gap-2 sm:gap-3">
        <div className="space-y-3 rounded-2xl border border-teal-800/20 bg-white p-3 sm:p-4 dark:border-teal-100/20 dark:bg-black">
          <LayoutList
            aria-hidden
            className="size-5 text-teal-800 dark:text-teal-300"
          />
          <div>
            <p className="font-medium">Engineer</p>
            <p className="text-muted-foreground">Blocked tasks</p>
          </div>
        </div>
        <div className="space-y-3 rounded-2xl border border-teal-800/20 bg-white p-3 sm:p-4 dark:border-teal-100/20 dark:bg-black">
          <Table2
            aria-hidden
            className="size-5 text-teal-800 dark:text-teal-300"
          />
          <div>
            <p className="font-medium">Founder</p>
            <p className="text-muted-foreground">Milestone overview</p>
          </div>
        </div>
      </div>
      <figcaption className="text-center text-teal-800 dark:text-teal-300">
        Same prompt, different views
      </figcaption>
    </figure>
  );
}
