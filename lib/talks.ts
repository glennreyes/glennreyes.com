import { cache } from 'react';

import {
  appearanceHistory,
  newestAppearancesFirst,
  withAppearanceRecording,
} from '@/lib/appearance-history';
import { cacheForHours } from '@/lib/cache';
import { db } from '@/lib/db';

async function fetchAllTalks() {
  'use cache';
  cacheForHours('talks');

  return db.query.talks.findMany({
    columns: {
      abstract: true,
      slug: true,
      status: true,
      title: true,
    },
    orderBy: (talks, { desc }) => [desc(talks.createdAt)],
  });
}

async function fetchTalkBySlug(slug: string) {
  'use cache';
  cacheForHours('talks', `talk-${slug}`);

  const talk = await db.query.talks.findFirst({
    where: (talks, { eq }) => eq(talks.slug, slug),
    with: {
      appearances: appearanceHistory,
    },
  });

  if (!talk) {
    throw new Error(`Talk with slug "${slug}" not found`);
  }

  return {
    ...talk,
    appearances: newestAppearancesFirst(talk.appearances).map(
      withAppearanceRecording,
    ),
  };
}

export const getAllTalks = cache(fetchAllTalks);

export const getTalkBySlug = cache(fetchTalkBySlug);
