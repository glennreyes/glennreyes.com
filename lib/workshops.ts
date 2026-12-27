import { cache } from 'react';

import {
  appearanceHistory,
  newestAppearancesFirst,
  withAppearanceRecording,
} from '@/lib/appearance-history';
import { cacheForHours } from '@/lib/cache';
import { currentWorkshops, listSessions } from '@/lib/current-sessions';
import { db } from '@/lib/db';

const currentRows = currentWorkshops.map(({ slug, summary, title }) => ({
  slug,
  summary,
  title,
}));
export const currentWorkshopSummaries = listSessions(currentRows, []);

async function fetchAllWorkshops() {
  'use cache';
  cacheForHours('workshops');

  const archive = await db.query.workshops.findMany({
    columns: {
      slug: true,
      summary: true,
      title: true,
    },
    orderBy: (workshops, { desc }) => [desc(workshops.createdAt)],
  });

  return listSessions(currentRows, archive);
}

async function fetchWorkshopBySlug(slug: string) {
  'use cache';
  cacheForHours('workshops', `workshop-${slug}`);

  const current = currentWorkshops.find((workshop) => workshop.slug === slug);
  const stored = await db.query.workshops.findFirst({
    columns: {
      curriculum: true,
      description: true,
      repository: true,
      slides: true,
      summary: true,
      tags: true,
      title: true,
    },
    where: (workshops, { eq }) => eq(workshops.slug, slug),
    with: {
      appearances: appearanceHistory,
    },
  });
  const workshop = current ?? stored;

  if (workshop === undefined) {
    throw new Error(`Workshop with slug "${slug}" not found`);
  }

  return {
    title: workshop.title,
    slug,
    status: current === undefined ? 'INACTIVE' : 'ACTIVE',
    summary: workshop.summary,
    tags: workshop.tags,
    editorial: current?.editorial,
    description:
      'description' in workshop ? workshop.description : workshop.summary,
    curriculum: stored?.curriculum ?? null,
    repository: stored?.repository ?? null,
    slides: stored?.slides ?? null,
    appearances: newestAppearancesFirst(stored?.appearances ?? []).map(
      withAppearanceRecording,
    ),
  };
}

async function fetchArchivedWorkshopSummaryBySlug(slug: string) {
  'use cache';
  cacheForHours('workshops', `workshop-${slug}`);

  const stored = await db.query.workshops.findFirst({
    columns: {
      slug: true,
      summary: true,
      title: true,
    },
    where: (workshops, { eq }) => eq(workshops.slug, slug),
  });

  if (stored === undefined) {
    return undefined;
  }

  return {
    ...stored,
    status: 'INACTIVE' as const,
  };
}

async function fetchWorkshopSummaryBySlug(slug: string) {
  const current = currentWorkshopSummaries.find(
    (workshop) => workshop.slug === slug,
  );

  if (current !== undefined) {
    return current;
  }

  return fetchArchivedWorkshopSummaryBySlug(slug);
}

export const getAllWorkshops = cache(fetchAllWorkshops);

export const getWorkshopSummaryBySlug = cache(fetchWorkshopSummaryBySlug);

export const getWorkshopBySlug = cache(fetchWorkshopBySlug);
