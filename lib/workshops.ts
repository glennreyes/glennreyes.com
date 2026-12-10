import { cache } from 'react';

import {
  appearanceHistory,
  newestAppearancesFirst,
  withAppearanceRecording,
} from '@/lib/appearance-history';
import { cacheForHours } from '@/lib/cache';
import { db } from '@/lib/db';

async function fetchAllWorkshops() {
  'use cache';
  cacheForHours('workshops');

  return db.query.workshops.findMany({
    columns: {
      slug: true,
      status: true,
      summary: true,
      title: true,
    },
    orderBy: (workshops, { asc }) => [asc(workshops.status)],
  });
}

async function fetchWorkshopPreviews(limit: number) {
  'use cache';
  cacheForHours('workshops');

  return db.query.workshops.findMany({
    columns: {
      slug: true,
      summary: true,
      tags: true,
      title: true,
    },
    limit,
    orderBy: (workshops, { asc }) => [asc(workshops.status)],
  });
}

async function fetchWorkshopBySlug(slug: string) {
  'use cache';
  cacheForHours('workshops', `workshop-${slug}`);

  const workshop = await db.query.workshops.findFirst({
    where: (workshops, { eq }) => eq(workshops.slug, slug),
    with: {
      appearances: appearanceHistory,
    },
  });

  if (!workshop) {
    throw new Error(`Workshop with slug "${slug}" not found`);
  }

  return {
    ...workshop,
    appearances: newestAppearancesFirst(workshop.appearances).map(
      withAppearanceRecording,
    ),
  };
}

export const getAllWorkshops = cache(fetchAllWorkshops);

export const getWorkshopPreviews = cache(fetchWorkshopPreviews);

export const getWorkshopBySlug = cache(fetchWorkshopBySlug);
