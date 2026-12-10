import type { SessionEditorial } from './speaking-content';

export const talkArchiveContent: Partial<Record<string, SessionEditorial>> = {
  'from-react-beginner-to-global-speaker': {
    summary:
      'How joining a local React meetup led to organizing events, giving a first talk, and speaking at conferences around the world.',
    highlights: [
      {
        title: 'Find a community',
        description:
          'Follow the first steps from learning React at work to attending and helping run a local meetup.',
      },
      {
        title: 'Give a first talk',
        description:
          'Hear how speaking at a familiar meetup made it easier to get on stage for the first time.',
      },
      {
        title: 'Take the next opportunity',
        description:
          'Trace how one local talk led to conferences across Europe and then further afield.',
      },
    ],
    visual: {
      caption: 'From the meetup to the conference stage',
      steps: [
        { title: 'Attend', description: 'Meet the local community' },
        { title: 'Organize', description: 'Help run a meetup' },
        { title: 'Speak', description: 'Share what you learned' },
      ],
    },
    resources: [
      { href: '/posts/2019#public-speaking', label: '2019 speaking diary' },
    ],
  },
  'typescript-patterns-for-better-react-components': {
    summary:
      'Type component variants, the React as prop, and forwarded refs so callers get useful autocomplete and more precise errors.',
    highlights: [
      {
        title: 'Model valid props',
        description:
          'Use unions to describe the combinations a component actually supports.',
      },
      {
        title: 'Type composition',
        description:
          'Keep compound components and polymorphic elements flexible while preserving their prop types.',
      },
      {
        title: 'Preserve ref inference',
        description:
          'See how to preserve TypeScript inference when forwarding refs.',
      },
    ],
    visual: {
      caption: 'Three places to sharpen component types',
      steps: [
        { title: 'Variants', description: 'Allow valid prop combinations' },
        { title: 'Polymorphism', description: 'Infer native element props' },
        { title: 'Refs', description: 'Keep the element type' },
      ],
    },
    resources: [
      {
        href: '/workshops/advanced-typescript-for-react',
        label: 'Advanced TypeScript workshop',
      },
    ],
  },
  'when-things-go-wrong-get-errors-right': {
    summary:
      'Design React error states that contain a failure, explain what happened, and help people recover.',
    highlights: [
      {
        title: 'Contain render failures',
        description:
          'Use error boundaries to give a broken part of the interface a fallback.',
      },
      {
        title: 'Write actionable messages',
        description:
          'Tell people what interrupted the task and give them a clear next step.',
      },
      {
        title: 'Time form feedback',
        description:
          'Make constraints visible up front and choose when to display validation errors.',
      },
    ],
    visual: {
      caption: 'An error state that helps someone continue',
      steps: [
        { title: 'Catch', description: 'Show a useful fallback' },
        { title: 'Explain', description: 'Say what went wrong' },
        { title: 'Recover', description: 'Offer a next step' },
      ],
    },
    resources: [
      {
        href: 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary',
        label: 'React error boundaries',
      },
    ],
  },
  'secrets-of-building-robust-ui-components': {
    summary:
      'Make React components easier to test, theme, and reuse with isolated development and smaller prop APIs.',
    highlights: [
      {
        title: 'Build in isolation',
        description:
          'Use a component explorer to inspect different UI states and test them directly.',
      },
      {
        title: 'Share design decisions',
        description:
          'Capture common colors, typography, and spacing in tokens that components can reuse.',
      },
      {
        title: 'Keep prop APIs small',
        description:
          'Use types and composition to make the supported ways of using a component easy to see.',
      },
    ],
    visual: {
      caption: 'From design tokens to dependable components',
      steps: [
        { title: 'Tokens', description: 'Share styling choices' },
        { title: 'Props', description: 'Define supported usage' },
        { title: 'Stories', description: 'Check the edge states' },
      ],
    },
    resources: [
      {
        href: '/posts/design-language',
        label: 'When Your Design System Finds Its Language',
      },
    ],
  },
  'building-modern-react-applications': {
    summary:
      'A look at how Context, Hooks, and Suspense changed the way React apps organize state, data, and components.',
    highlights: [
      {
        title: 'Place state where it belongs',
        description:
          'Decide what a component can own and what a group of components needs to share.',
      },
      {
        title: 'Handle asynchronous UI',
        description:
          'Explore how data fetching and loading boundaries fit into a component tree.',
      },
      {
        title: 'Shape the architecture',
        description:
          'See where types and a design system help a growing React app stay consistent.',
      },
    ],
    visual: {
      caption: 'React architecture through the lens of 2019',
      steps: [
        { title: 'Context', description: 'Share state locally' },
        { title: 'Hooks', description: 'Compose component logic' },
        { title: 'Suspense', description: 'Define loading boundaries' },
      ],
    },
    resources: [
      {
        href: '/talks/with-great-power-comes-great-react-hooks',
        label: 'The React Hooks talk',
      },
    ],
  },
  'third-party-or-custom-code': {
    summary:
      'A way to decide when a library earns its place in your app and when a small implementation of your own is easier to maintain.',
    highlights: [
      {
        title: 'Start with the problem',
        description:
          'List what the app actually needs before comparing libraries or designing an alternative.',
      },
      {
        title: 'Check what a dependency costs',
        description:
          'Look at API coverage, bundle size, documentation, and maintenance before adding it.',
      },
      {
        title: 'Account for ownership',
        description:
          'Weigh the control of custom code against the work of testing and maintaining it.',
      },
    ],
    visual: {
      caption: 'What to weigh in a build-or-adopt decision',
      steps: [
        { title: 'Fit', description: 'Does it solve enough?' },
        { title: 'Cost', description: 'How much ships?' },
        { title: 'Ownership', description: 'Who maintains it?' },
      ],
    },
  },
  'with-great-power-comes-great-react-hooks': {
    summary:
      'An early tour of React Hooks and what they made possible for function components and reusable logic.',
    highlights: [
      {
        title: 'Add local state',
        description:
          'See how function components can hold state and use a reducer for more involved updates.',
      },
      {
        title: 'Work with effects',
        description:
          'Learn how the original Hooks API handled synchronization and cleanup.',
      },
      {
        title: 'Extract a custom Hook',
        description:
          'Package reusable behavior so multiple components can use the same logic.',
      },
    ],
    visual: {
      caption: 'How Hooks changed function components',
      steps: [
        { title: 'State', description: 'Remember local values' },
        { title: 'Effects', description: 'Synchronize and clean up' },
        { title: 'Custom Hooks', description: 'Share reusable behavior' },
      ],
    },
    resources: [
      {
        href: 'https://react.dev/reference/react/hooks',
        label: 'React Hooks reference',
      },
    ],
  },
  'from-learning-to-thinking-in-graphql': {
    summary:
      'Follow a GraphQL operation from the fields a client requests to the schema, resolvers, and data fetching behind it.',
    highlights: [
      {
        title: 'Model the schema',
        description:
          'Define small types and purpose-built mutations around the operations clients need.',
      },
      {
        title: 'Connect the resolvers',
        description:
          'Resolve fields against existing data and use request context to handle access.',
      },
      {
        title: 'Batch repeated lookups',
        description:
          'See where DataLoader can reduce repeated calls as a query resolves nested fields.',
      },
    ],
    visual: {
      caption: 'What happens behind a GraphQL query',
      steps: [
        { title: 'Query', description: 'Request specific fields' },
        { title: 'Schema', description: 'Validate the selection' },
        { title: 'Resolvers', description: 'Fetch the requested data' },
      ],
    },
    resources: [
      {
        href: '/workshops/graphql-for-react-developers',
        label: 'GraphQL for React workshop',
      },
    ],
  },
  'building-zero-config-tools-for-graphql': {
    summary:
      'How building Graphpack made it possible to start a GraphQL server without assembling the tooling for every project.',
    highlights: [
      {
        title: 'Find the repeated setup',
        description:
          'Identify which build and development tasks every new server has to repeat.',
      },
      {
        title: 'Pick useful defaults',
        description:
          'See how Graphpack bundles compilation and development reloads with a minimal server setup.',
      },
      {
        title: 'Separate development and production',
        description:
          'Follow how the tool turns the same schema and resolvers into a local server or a production build.',
      },
    ],
    visual: {
      caption: 'The setup Graphpack handles for a server',
      steps: [
        { title: 'Schema', description: 'Write types and resolvers' },
        { title: 'Develop', description: 'Reload as code changes' },
        { title: 'Build', description: 'Bundle the production server' },
      ],
    },
    resources: [
      {
        href: 'https://github.com/glennreyes/graphpack',
        label: 'Graphpack source',
      },
    ],
  },
  'optimizing-apps-with-code-splitting': {
    summary:
      'Use dynamic imports to control what a React app downloads first and what it can load when a visitor needs it.',
    highlights: [
      {
        title: 'Reduce the initial bundle',
        description:
          'Identify code that can wait until after the first page loads.',
      },
      {
        title: 'Choose split points',
        description:
          'Use dynamic imports at boundaries such as routes or heavier components.',
      },
      {
        title: 'Inspect the output',
        description:
          'Check what the build put in each chunk and when visitors will download it.',
      },
    ],
    visual: {
      caption: 'Load app code when a visitor needs it',
      steps: [
        { title: 'First load', description: 'Ship the essentials' },
        { title: 'Navigation', description: 'Request a route chunk' },
        { title: 'Interaction', description: 'Load heavier UI later' },
      ],
    },
    resources: [
      {
        href: '/posts/code-splitting',
        label: 'Client and server code splitting in webpack',
      },
    ],
  },
  'react-fiber': {
    summary:
      'A snapshot of React Fiber before its release, explaining why React replaced its original reconciliation algorithm.',
    highlights: [
      {
        title: 'Understand reconciliation',
        description:
          'See how React decides what needs to change when a component tree updates.',
      },
      {
        title: 'Split work into units',
        description:
          'Explore how Fiber gives React smaller pieces of rendering work it can schedule.',
      },
      {
        title: 'Prioritize visible updates',
        description:
          'Learn why interruptible work matters when urgent updates and slower work compete.',
      },
    ],
    visual: {
      caption: 'How Fiber reorganizes rendering work',
      steps: [
        { title: 'Update', description: 'Compare the component trees' },
        { title: 'Units', description: 'Break work into pieces' },
        { title: 'Schedule', description: 'Prioritize urgent work' },
      ],
    },
    resources: [
      {
        href: 'https://github.com/acdlite/react-fiber-architecture',
        label: 'React Fiber architecture notes',
      },
    ],
  },
};
