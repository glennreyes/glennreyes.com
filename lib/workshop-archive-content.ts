import type { SessionEditorial } from './speaking-content';

export const workshopArchiveContent: Partial<Record<string, SessionEditorial>> =
  {
    'advanced-graphql': {
      summary:
        'Build a GraphQL API with more control over schemas, data fetching, and access.',
      highlights: [
        {
          title: 'Compose a schema',
          description:
            'Build an Apollo Server API with resolvers, custom directives, and schema stitching.',
        },
        {
          title: 'Improve data fetching',
          description:
            'Use batching and caching to reduce duplicate work when resolving data.',
        },
        {
          title: 'Protect and test the API',
          description:
            'Add authentication and authorization, then cover the API with unit and integration tests.',
        },
      ],
      visual: {
        caption: 'Anatomy of a GraphQL API',
        steps: [
          { title: 'Schema', description: 'Types and directives' },
          { title: 'Resolvers', description: 'Batch and cache reads' },
          { title: 'Access', description: 'Check permissions' },
        ],
      },
      resources: [
        {
          href: 'https://speakerdeck.com/glennreyes/graphql-for-js-developers',
          label: 'Slides',
        },
        {
          href: 'https://github.com/glennreyes/graphql-workshop-prev',
          label: 'Archived GraphQL exercises',
        },
      ],
    },
    'advanced-typescript-for-react': {
      summary:
        'Practice typing React components whose props change with how they’re used.',
      repository: 'https://github.com/glennreyes/advanced-typescript-workshop',
      highlights: [
        {
          title: 'Model valid prop combinations',
          description:
            'Use discriminated unions to make incompatible props a type error.',
        },
        {
          title: 'Type flexible components',
          description:
            'Work through compound and polymorphic component patterns.',
        },
        {
          title: 'Reuse components across data types',
          description:
            'Write generic components and practice typing components that forward refs.',
        },
      ],
      visual: {
        caption: 'A typed component API',
        steps: [
          { title: 'Variants', description: 'Valid prop combinations' },
          { title: 'Composition', description: 'Compound components' },
          { title: 'Generics', description: 'Infer the item type' },
        ],
      },
      resources: [
        {
          href: 'https://speakerdeck.com/glennreyes/advanced-typescript-for-react',
          label: 'CityJS London slides',
        },
        {
          href: 'https://github.com/glennreyes/advanced-typescript-workshop/tree/main/exercises',
          label: 'TypeScript exercises',
        },
        {
          href: '/talks/typescript-patterns-for-better-react-components',
          label: 'Related TypeScript talk',
        },
      ],
    },
    'building-web3-dapps-with-react': {
      summary:
        'Build a React app that connects a wallet to smart contracts on Ethereum.',
      repository: 'https://github.com/glennreyes/react-dapp',
      highlights: [
        {
          title: 'Connect a wallet',
          description:
            'Set up MetaMask and a local Ethereum development environment with Hardhat.',
        },
        {
          title: 'Write a smart contract',
          description:
            'Create a Solidity contract and follow a transaction through confirmation or failure.',
        },
        {
          title: 'Connect React to Ethereum',
          description:
            'Make a wallet interface and interact with an ERC-20 token from the app.',
        },
      ],
      visual: {
        caption: 'From wallet to smart contract',
        steps: [
          { title: 'MetaMask', description: 'Connect a wallet' },
          { title: 'Solidity', description: 'Define contract behavior' },
          { title: 'React', description: 'Show transaction results' },
        ],
      },
      resources: [
        {
          href: 'https://speakerdeck.com/glennreyes/building-dapps-with-react',
          label: 'Workshop slides',
        },
        {
          href: '/workshops/navigating-ui-ux-challenges-of-web3-and-dapps',
          label: 'Workshop on Web3 UX',
        },
      ],
    },
    'graphql-for-react-developers': {
      summary:
        'Use Apollo Client to query, update, and subscribe to data in a React application.',
      repository: 'https://github.com/glennreyes/graphql-workshop',
      highlights: [
        {
          title: 'Fetch data close to the UI',
          description:
            'Write queries and put reusable fragments next to the components that need them.',
        },
        {
          title: 'Update the UI optimistically',
          description:
            'Write mutations, update the Apollo cache, and give users immediate feedback.',
        },
        {
          title: 'Subscribe to live updates',
          description:
            'Use GraphQL subscriptions to keep React views in sync when data changes.',
        },
      ],
      visual: {
        caption: 'GraphQL from a React app',
        steps: [
          { title: 'Query', description: 'Load the feed' },
          { title: 'Mutate', description: 'Show the new post' },
          { title: 'Subscribe', description: 'Receive live updates' },
        ],
      },
      resources: [
        {
          href: 'https://github.com/glennreyes/graphql-workshop/tree/main/docs/exercises',
          label: 'GraphQL exercises',
        },
        {
          href: 'https://speakerdeck.com/glennreyes/graphql-for-react-developers',
          label: '2023 workshop slides',
        },
        {
          href: 'https://github.com/glennreyes/react-graphql-workshop',
          label: 'Earlier workshop code',
        },
      ],
    },
    'navigating-ui-ux-challenges-of-web3-and-dapps': {
      summary:
        'Design clearer experiences for wallets, smart contracts, and transactions in decentralized apps.',
      highlights: [
        {
          title: 'Map the pieces of a Dapp',
          description:
            'Understand how the wallet, smart contract, and interface fit together.',
        },
        {
          title: 'Identify where people get stuck',
          description:
            'Look at wallet setup, approvals, and the wait for transactions to confirm.',
        },
        {
          title: 'Make transaction status clearer',
          description:
            'Discuss design changes that help users understand what happened and what to do next.',
        },
      ],
      visual: {
        caption: 'A wallet transaction from the user’s side',
        steps: [
          { title: 'Connect', description: 'Explain wallet access' },
          { title: 'Approve', description: 'Show what gets signed' },
          { title: 'Confirm', description: 'Explain what happened' },
        ],
      },
      resources: [
        {
          href: 'https://speakerdeck.com/glennreyes/ux-challenges-of-web3-and-dapps',
          label: 'Wey Wey Web slides',
        },
        {
          href: '/workshops/building-web3-dapps-with-react',
          label: 'Build a Dapp in React',
        },
      ],
    },
  };
