// Drizzle uses literal true values to infer the selected event fields.
export const appearanceHistory = {
  columns: {
    date: true,
    recording: true,
    slug: true,
  },
  with: {
    event: {
      columns: {
        name: true,
        slug: true,
      },
      with: {
        location: {
          columns: {
            city: true,
            country: true,
            state: true,
          },
        },
      },
    },
  },
} as const;

export function newestAppearancesFirst<T extends { date: Date }>(
  appearances: readonly T[],
): T[] {
  return [...appearances].sort(
    (first, second) => second.date.getTime() - first.date.getTime(),
  );
}
