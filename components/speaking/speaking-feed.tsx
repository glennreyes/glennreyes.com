import type { Talk, Workshop } from '@/drizzle/schema';

import { Feed, FeedItem } from '@/components/ui/layout/feed';
import { MDXContent } from '@/components/ui/mdx/mdx-content';

type SpeakingFeedProps =
  | {
      kind: 'Talks';
      sessions: Pick<Talk, 'abstract' | 'slug' | 'status' | 'title'>[];
    }
  | {
      kind: 'Workshops';
      sessions: Pick<Workshop, 'summary' | 'slug' | 'status' | 'title'>[];
    };

export function SpeakingFeed({ kind, sessions }: SpeakingFeedProps) {
  const groups = [
    {
      title: 'Current',
      description:
        kind === 'Talks'
          ? '30-minute talks for 2027.'
          : 'Three-hour workshops for 2027.',
      items: sessions.filter((session) => session.status === 'ACTIVE'),
    },
    {
      title: 'Past',
      description:
        kind === 'Talks'
          ? 'Earlier talks, recordings and slides.'
          : 'Earlier workshops, exercises and code.',
      items: sessions.filter((session) => session.status === 'INACTIVE'),
    },
  ];

  return (
    <div className="not-prose grid gap-12">
      {groups
        .filter((group) => group.items.length > 0)
        .map((group) => (
          <section
            aria-label={group.title}
            className="scroll-mt-24"
            id={group.title.toLowerCase()}
            key={group.title}
          >
            <Feed title={group.title} description={group.description}>
              {group.items.map((session) => (
                <FeedItem
                  key={session.slug}
                  title={session.title}
                  action={
                    kind === 'Talks' ? 'Talk details' : 'Workshop details'
                  }
                  link={`/${kind.toLowerCase()}/${session.slug}`}
                  description={
                    <div className="prose text-muted-foreground">
                      <MDXContent
                        source={
                          'abstract' in session
                            ? session.abstract
                            : session.summary
                        }
                      />
                    </div>
                  }
                />
              ))}
            </Feed>
          </section>
        ))}
    </div>
  );
}
