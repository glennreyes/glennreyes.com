export interface SessionResource {
  href: string;
  label: string;
}

export interface SessionDiagram {
  caption: string;
  steps: { title: string; description: string }[];
}

export interface SessionEditorial {
  summary: string;
  highlights: { title: string; description: string }[];
  companion?: SessionResource;
  prerequisites?: string;
  repository?: string;
  resources?: SessionResource[];
  visual?: SessionDiagram;
}

const workshopRepository =
  'https://github.com/glennreyes/generative-ui-mcp-workshop';

export const generativeUITalk = {
  slug: 'ui-that-builds-itself',
  summary:
    'How AI conversations can turn the same prompt into different interactive React views, and where MCP fits.',
  highlights: [
    {
      title: 'Start with a prompt',
      description:
        'See how the same request can lead to different interfaces depending on the user’s context.',
    },
    {
      title: 'Render with React',
      description:
        'Explore how structured tool results become interactive views.',
    },
    {
      title: 'Design for the next action',
      description:
        'Consider what changes for components, state and navigation when the interface adapts during a conversation.',
    },
  ],
  resources: [
    { href: '/posts/from-screens-to-intent', label: 'From Screens to Intent' },
    {
      href: '/workshops/building-generative-ui-with-mcp-in-react',
      label: 'Past workshop and code',
    },
  ],
};

export const generativeUIWorkshop = {
  slug: 'building-generative-ui-with-mcp-in-react',
  repository: workshopRepository,
  summary:
    'Build a conference agenda inside an AI conversation using React, TypeScript and MCP Apps.',
  highlights: [
    {
      title: 'Expose a typed MCP tool',
      description:
        'Validate filters and return structured results from the React Alicante schedule.',
    },
    {
      title: 'Build two React views',
      description:
        'Show the same sessions as a browsable list or a comparison table.',
    },
    {
      title: 'Connect the UI back to MCP',
      description:
        'Let users refine their results with filters that call the server.',
    },
  ],
  resources: [
    {
      href: `${workshopRepository}/blob/main/docs/setup.md`,
      label: 'Setup guide',
    },
    {
      href: `${workshopRepository}/blob/main/docs/exercises/README.md`,
      label: 'Exercises and solutions',
    },
    {
      href: `${workshopRepository}/blob/main/slides/README.md`,
      label: 'React Alicante slides',
    },
    {
      href: '/talks/ui-that-builds-itself',
      label: 'Watch the related talk',
    },
  ],
};
