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

const organizerRecordings: Partial<Record<string, string>> = {
  '2026-03-dutch-ai-conference-talk':
    'https://aiconference.nl/session/mcp-ui-and-the-future-of-interactive-conversations/',
  // Frontend Con, From Learning to Thinking in GraphQL.
  cmf5mjlbx002l4m1h8b3cj39v: 'https://youtu.be/y-OrNiyH2yM',
  // Porto Tech Hub and Heapcon, TypeScript Patterns for Better React Components.
  cmf5mjsyi005o4m1hydrjngde: 'https://youtu.be/A3M-lsiaU_I',
  cmf5mjruw00584m1hfwox70iy: 'https://youtu.be/qqFpGHhfYGQ',
};

const retiredRecordingLinks: Partial<Record<string, string>> = {
  // This Wey Wey Web video covers the robust UI talk, not the Web3 workshop.
  cmf5mjphv00494m1hg091qyrf: 'https://youtu.be/jAoqstUvjSs?feature=shared',
  // Pusher's recording page for the spring 2017 ViennaJS meetup returns 404.
  cmf5mjjhi001u4m1hfdp2wz8e:
    'https://pusher.com/sessions/meetup/viennajs/leveraging-code-splitting-in-react-apps',
};

export function withAppearanceRecording<
  T extends { recording: string | null; slug: string },
>(appearance: T) {
  const { slug } = appearance;
  const stored = appearance.recording?.trim() ?? '';
  return {
    ...appearance,
    recording:
      stored === ''
        ? (organizerRecordings[slug] ?? null)
        : stored === retiredRecordingLinks[slug]
          ? null
          : stored,
  };
}

export function newestAppearancesFirst<T extends { date: Date }>(
  appearances: readonly T[],
): T[] {
  return [...appearances].sort(
    (first, second) => second.date.getTime() - first.date.getTime(),
  );
}
