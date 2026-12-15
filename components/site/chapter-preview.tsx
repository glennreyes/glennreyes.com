import { SectionLink } from '@/components/site/section-link';
import { Page } from '@/components/ui/layout/page';
import { SiteImage } from '@/components/ui/site-image';
import { instagramProfile, stravaProfile } from '@/lib/constants';

interface ChapterPreviewProps {
  chapter: 'freediving' | 'sport';
}

export function ChapterPreview({ chapter }: ChapterPreviewProps) {
  const underwater = chapter === 'freediving';
  return (
    <Page>
      <section className="grid gap-8 md:grid-cols-2 md:items-center md:gap-16">
        <div className="aspect-portrait bg-muted relative overflow-hidden rounded-xl">
          <SiteImage
            alt={
              underwater
                ? 'A freediver silhouetted in blue water between two rock walls'
                : 'Glenn gripping the rowing handle at HYROX Barcelona'
            }
            className="object-cover"
            fill
            preload
            quality={90}
            sizes="(max-width: 767px) 100vw, 50vw"
            src={
              underwater
                ? '/media/freediving/blue-canyon.webp'
                : '/media/sport/hyrox-barcelona-row.webp'
            }
          />
        </div>
        <div className="grid justify-items-start gap-6">
          <div className="grid gap-3">
            <h1 className="font-medium">
              {underwater ? 'Freediving.' : 'Sports.'}
            </h1>
            <p>
              {underwater
                ? 'A different perspective, below the surface.'
                : 'Freediving, running, HYROX, and life away from the screen.'}
            </p>
            <p className="text-muted-foreground">
              More of this side of me, soon.
            </p>
          </div>
          <SectionLink href={underwater ? instagramProfile : stravaProfile}>
            <svg
              aria-hidden="true"
              className="mr-2 size-4 shrink-0"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              {underwater ? (
                <>
                  <g fill="none" stroke="currentColor" strokeWidth="2.2">
                    <rect x="1.1" y="1.1" width="21.8" height="21.8" rx="5.6" />
                    <circle cx="12" cy="12" r="5.1" />
                  </g>
                  <circle cx="18.4" cy="5.6" r="1.44" />
                </>
              ) : (
                <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169" />
              )}
            </svg>
            {underwater
              ? 'Follow along on Instagram'
              : 'Follow along on Strava'}
          </SectionLink>
        </div>
      </section>
    </Page>
  );
}
