import { cache } from 'react';

import {
  appearanceHistory,
  newestAppearancesFirst,
  withAppearanceRecording,
} from '@/lib/appearance-history';
import { cacheForHours } from '@/lib/cache';
import { currentTalks, listSessions } from '@/lib/current-sessions';
import { db } from '@/lib/db';

const currentRows = currentTalks.map(({ abstract, slug, title }) => ({
  abstract,
  slug,
  title,
}));
export const currentTalkSummaries = listSessions(currentRows, []);

async function fetchAllTalks() {
  'use cache';
  cacheForHours('talks');

  const archive = await db.query.talks.findMany({
    columns: {
      abstract: true,
      slug: true,
      title: true,
    },
    orderBy: (talks, { desc }) => [desc(talks.createdAt)],
  });

  return listSessions(currentRows, archive);
}

async function fetchTalkBySlug(slug: string) {
  'use cache';
  cacheForHours('talks', `talk-${slug}`);

  const current = currentTalks.find((talk) => talk.slug === slug);
  const stored = await db.query.talks.findFirst({
    columns: { abstract: true, slides: true, tags: true, title: true },
    where: (talks, { eq }) => eq(talks.slug, slug),
    with: {
      appearances: appearanceHistory,
    },
  });
  const talk = current ?? stored;

  if (talk === undefined) {
    throw new Error(`Talk with slug "${slug}" not found`);
  }

  return {
    title: talk.title,
    slug,
    status: current === undefined ? 'INACTIVE' : 'ACTIVE',
    abstract: talk.abstract,
    tags: talk.tags,
    editorial: current?.editorial,
    slides: stored?.slides ?? null,
    appearances: newestAppearancesFirst(stored?.appearances ?? []).map(
      withAppearanceRecording,
    ),
  };
}

async function fetchArchivedTalkSummaryBySlug(slug: string) {
  'use cache';
  cacheForHours('talks', `talk-${slug}`);

  const stored = await db.query.talks.findFirst({
    columns: {
      abstract: true,
      slug: true,
      title: true,
    },
    where: (talks, { eq }) => eq(talks.slug, slug),
  });

  if (stored === undefined) {
    return undefined;
  }

  return {
    ...stored,
    status: 'INACTIVE' as const,
  };
}

async function fetchTalkSummaryBySlug(slug: string) {
  const current = currentTalkSummaries.find((talk) => talk.slug === slug);

  if (current !== undefined) {
    return current;
  }

  return fetchArchivedTalkSummaryBySlug(slug);
}

export const getAllTalks = cache(fetchAllTalks);

export const getTalkSummaryBySlug = cache(fetchTalkSummaryBySlug);

export const getTalkBySlug = cache(fetchTalkBySlug);
