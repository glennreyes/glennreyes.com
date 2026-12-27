import { getEventOgSummaryBySlug } from '@/lib/events';
import { detailImageBySlug } from '@/lib/og-image';

const date = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const { generateImageMetadata, render } = detailImageBySlug(
  getEventOgSummaryBySlug,
  (event) => ({
    title: event.name,
    detail: [event.location.city, date.format(event.startDate)]
      .filter(Boolean)
      .join(' · '),
  }),
);

export { generateImageMetadata, render as default };
