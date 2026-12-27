import type { PostSummary } from '@/lib/posts';

import {
  description as siteDescription,
  name as siteName,
  origin as siteOrigin,
  personalChaptersPublished,
} from '@/lib/constants';
import { getAllEvents } from '@/lib/events';
import { getAllPublishedPosts } from '@/lib/posts';
import { nowSnapshot } from '@/lib/site-content';
import { getAllTalks, getTalkSummaryBySlug } from '@/lib/talks';
import { getAllWorkshops, getWorkshopSummaryBySlug } from '@/lib/workshops';

interface MCPToolDefinition {
  description: string;
  inputSchema: {
    properties?: Record<string, unknown>;
    required?: string[];
    type: string;
  };
  name: string;
}

interface MCPContentDocument {
  text: string;
  type: 'text';
}

interface MCPUIResource {
  content: string;
  metadata?: Record<string, unknown>;
  type: 'inline-html' | 'external-url' | 'remote-dom';
}

interface MCPResponse {
  content?: MCPContentDocument[];
  isError?: boolean;
  tools?: MCPToolDefinition[];
  uiResource?: MCPUIResource;
}

// Types for searchable content
interface SearchableTalk {
  title: string;
  abstract: string;
  slug: string;
  status: string;
  tags?: string[];
}

interface SearchableWorkshop {
  title: string;
  summary: string;
  slug: string;
  status: string;
  tags?: string[];
}

interface SearchableEvent {
  name: string;
  slug: string;
  startDate: Date;
  location: {
    city: string;
    country: string;
    state?: string;
  };
  appearances: {
    talk?: { title: string };
    workshop?: { title: string };
  }[];
}

// Union type for all searchable content
type SearchableContent =
  PostSummary | SearchableTalk | SearchableWorkshop | SearchableEvent;

export interface MCPDataSources {
  getAllEvents: () => PromiseLike<Awaited<ReturnType<typeof getAllEvents>>>;
  getAllPublishedPosts: () => PromiseLike<
    Awaited<ReturnType<typeof getAllPublishedPosts>>
  >;
  getAllTalks: () => PromiseLike<Awaited<ReturnType<typeof getAllTalks>>>;
  getAllWorkshops: () => PromiseLike<
    Awaited<ReturnType<typeof getAllWorkshops>>
  >;
  getTalkSummaryBySlug?: (
    slug: string,
  ) => PromiseLike<Awaited<ReturnType<typeof getTalkSummaryBySlug>>>;
  getWorkshopSummaryBySlug?: (
    slug: string,
  ) => PromiseLike<Awaited<ReturnType<typeof getWorkshopSummaryBySlug>>>;
}

const defaultDataSources: MCPDataSources = {
  getAllEvents,
  getAllPublishedPosts,
  getAllTalks,
  getAllWorkshops,
  getTalkSummaryBySlug,
  getWorkshopSummaryBySlug,
};
const MCP_TOOLS: MCPToolDefinition[] = [
  {
    description:
      'Get a whole-person overview of Glenn Reyes across Tech and Sports (Freediving, Running, and HYROX)',
    inputSchema: {
      properties: {},
      type: 'object',
    },
    name: 'get_profile_snapshot',
  },
  {
    description: 'Get all blog posts with their metadata',
    inputSchema: {
      properties: {},
      type: 'object',
    },
    name: 'get_all_posts',
  },
  {
    description: 'Get a specific blog post by slug',
    inputSchema: {
      properties: {
        slug: {
          description: 'The slug of the post',
          type: 'string',
        },
      },
      required: ['slug'],
      type: 'object',
    },
    name: 'get_post_by_slug',
  },
  {
    description: 'Get all talks with their metadata',
    inputSchema: {
      properties: {},
      type: 'object',
    },
    name: 'get_all_talks',
  },
  {
    description: 'Get a specific talk by slug',
    inputSchema: {
      properties: {
        slug: {
          description: 'The slug of the talk',
          type: 'string',
        },
      },
      required: ['slug'],
      type: 'object',
    },
    name: 'get_talk_by_slug',
  },
  {
    description: 'Get all workshops with their metadata',
    inputSchema: {
      properties: {},
      type: 'object',
    },
    name: 'get_all_workshops',
  },
  {
    description: 'Get a specific workshop by slug',
    inputSchema: {
      properties: {
        slug: {
          description: 'The slug of the workshop',
          type: 'string',
        },
      },
      required: ['slug'],
      type: 'object',
    },
    name: 'get_workshop_by_slug',
  },
  {
    description: 'Get all appearances (events) with their metadata',
    inputSchema: {
      properties: {},
      type: 'object',
    },
    name: 'get_all_appearances',
  },
  {
    description: 'Get a specific appearance/event by slug',
    inputSchema: {
      properties: {
        slug: {
          description: 'The slug of the appearance/event',
          type: 'string',
        },
      },
      required: ['slug'],
      type: 'object',
    },
    name: 'get_appearance_by_slug',
  },
  {
    description: 'Search across all content (posts, talks, workshops)',
    inputSchema: {
      properties: {
        contentType: {
          default: 'all',
          description: 'Type of content to search',
          enum: ['all', 'posts', 'talks', 'workshops'],
          type: 'string',
        },
        query: {
          description: 'Search query',
          type: 'string',
        },
      },
      required: ['query'],
      type: 'object',
    },
    name: 'search_content',
  },
];

export const listTools = () => MCP_TOOLS;

const toJSONContent = (value: unknown): MCPResponse => ({
  content: [
    {
      text: JSON.stringify(value, null, 2),
      type: 'text',
    },
  ],
});
const createInteractiveTable = (
  data: unknown[],
  title: string,
): MCPResponse => {
  const tableHTML = `
    <div style="font-family: system-ui, sans-serif; padding: 20px; max-width: 100%; overflow-x: auto;">
      <h2 style="margin-bottom: 16px; color: #1f2937;">${title}</h2>
      <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px;">
        <pre style="margin: 0; white-space: pre-wrap; color: #374151; font-size: 14px;">${JSON.stringify(data, null, 2)}</pre>
      </div>
      <p style="margin-top: 12px; color: #6b7280; font-size: 14px;">
        ${Array.isArray(data) ? data.length : 1} item${Array.isArray(data) && data.length !== 1 ? 's' : ''} found
      </p>
    </div>
  `;

  return {
    content: [
      {
        text: JSON.stringify(data, null, 2),
        type: 'text',
      },
    ],
    uiResource: {
      content: tableHTML,
      type: 'inline-html',
      metadata: {
        count: Array.isArray(data) ? data.length : 1,
        title,
      },
    },
  };
};

export function resolveDataSources(
  overrides: Partial<MCPDataSources> = {},
): MCPDataSources {
  return {
    getAllEvents: overrides.getAllEvents ?? defaultDataSources.getAllEvents,
    getAllPublishedPosts:
      overrides.getAllPublishedPosts ?? defaultDataSources.getAllPublishedPosts,
    getAllTalks: overrides.getAllTalks ?? defaultDataSources.getAllTalks,
    getAllWorkshops:
      overrides.getAllWorkshops ?? defaultDataSources.getAllWorkshops,
    getTalkSummaryBySlug:
      overrides.getTalkSummaryBySlug ??
      (overrides.getAllTalks === undefined ||
      overrides.getAllTalks === defaultDataSources.getAllTalks
        ? defaultDataSources.getTalkSummaryBySlug
        : undefined),
    getWorkshopSummaryBySlug:
      overrides.getWorkshopSummaryBySlug ??
      (overrides.getAllWorkshops === undefined ||
      overrides.getAllWorkshops === defaultDataSources.getAllWorkshops
        ? defaultDataSources.getWorkshopSummaryBySlug
        : undefined),
  };
}

const validateString = (value: unknown, fieldName: string): string => {
  if (typeof value !== 'string') {
    throw new Error(`${fieldName} must be a string`);
  }

  return value;
};
const validateSlug = (slug: unknown): string => validateString(slug, 'Slug');
const findBySlug = <T extends { slug: string }>(
  items: T[],
  slug: string,
  type: string,
): T => {
  const item = items.find((candidate) => candidate.slug === slug);

  if (!item) {
    throw new Error(`${type} with slug "${slug}" not found`);
  }

  return item;
};

const findTalkBySlug = async (slug: string, dataSources: MCPDataSources) => {
  const lookup =
    dataSources.getTalkSummaryBySlug !== undefined &&
    dataSources.getTalkSummaryBySlug !== getTalkSummaryBySlug
      ? dataSources.getTalkSummaryBySlug
      : dataSources.getAllTalks === getAllTalks
        ? getTalkSummaryBySlug
        : undefined;

  if (lookup !== undefined) {
    const talk = await lookup(slug);

    if (talk === undefined) {
      throw new Error(`Talk with slug "${slug}" not found`);
    }

    return talk;
  }

  return findBySlug(await dataSources.getAllTalks(), slug, 'Talk');
};

const findWorkshopBySlug = async (
  slug: string,
  dataSources: MCPDataSources,
) => {
  const lookup =
    dataSources.getWorkshopSummaryBySlug !== undefined &&
    dataSources.getWorkshopSummaryBySlug !== getWorkshopSummaryBySlug
      ? dataSources.getWorkshopSummaryBySlug
      : dataSources.getAllWorkshops === getAllWorkshops
        ? getWorkshopSummaryBySlug
        : undefined;

  if (lookup !== undefined) {
    const workshop = await lookup(slug);

    if (workshop === undefined) {
      throw new Error(`Workshop with slug "${slug}" not found`);
    }

    return workshop;
  }

  return findBySlug(await dataSources.getAllWorkshops(), slug, 'Workshop');
};

export async function handleToolCall(
  toolName: string,
  args: Record<string, unknown>,
  dataSources: MCPDataSources = defaultDataSources,
): Promise<MCPResponse> {
  try {
    switch (toolName) {
      case 'get_profile_snapshot': {
        const snapshot = [
          {
            name: siteName,
            location: 'Vienna, Austria',
            bio: siteDescription,
            primaryChapter: 'tech',
            personalChaptersPublished,
            chapters: nowSnapshot.map((item) => ({
              chapter: item.chapter,
              focus: item.title,
              detail: item.detail,
              url: `${siteOrigin}${item.href}`,
            })),
          },
        ];

        return createInteractiveTable(snapshot, 'Glenn Reyes Profile Snapshot');
      }

      case 'get_all_posts': {
        const posts = await dataSources.getAllPublishedPosts();

        return createInteractiveTable(posts, 'Blog Posts');
      }

      case 'get_post_by_slug': {
        const slug = validateSlug(args.slug);
        const posts = await dataSources.getAllPublishedPosts();
        const post = findBySlug(posts, slug, 'Post');

        return toJSONContent(post);
      }

      case 'get_all_talks': {
        const talks = await dataSources.getAllTalks();

        return createInteractiveTable(talks, 'Talks & Presentations');
      }

      case 'get_talk_by_slug': {
        const slug = validateSlug(args.slug);

        return toJSONContent(await findTalkBySlug(slug, dataSources));
      }

      case 'get_all_workshops': {
        const workshops = await dataSources.getAllWorkshops();

        return createInteractiveTable(workshops, 'Workshops & Training');
      }

      case 'get_workshop_by_slug': {
        const slug = validateSlug(args.slug);

        return toJSONContent(await findWorkshopBySlug(slug, dataSources));
      }

      case 'get_all_appearances': {
        const events = await dataSources.getAllEvents();

        return createInteractiveTable(events, 'Speaking Appearances');
      }

      case 'get_appearance_by_slug': {
        const slug = validateSlug(args.slug);
        const events = await dataSources.getAllEvents();
        const event = findBySlug(events, slug, 'Appearance');

        return toJSONContent(event);
      }

      case 'search_content': {
        const query = validateString(args.query, 'Query');
        const contentType =
          typeof args.contentType === 'string' ? args.contentType : 'all';
        const loweredQuery = query.toLowerCase();
        const results: Record<string, unknown>[] = [];
        const matchesString = (value: string | undefined): boolean =>
          Boolean(value?.toLowerCase().includes(loweredQuery));
        const matchesTags = (tags: string[] | undefined): boolean =>
          Boolean(
            tags?.some((tag) => tag.toLowerCase().includes(loweredQuery)),
          );
        const matchesEntry = (entry: SearchableContent): boolean => {
          const searchableFields: string[] = [];

          // Get title or name
          if ('title' in entry) {
            searchableFields.push(entry.title);
          }

          if ('name' in entry) {
            searchableFields.push(entry.name);
          }

          // Get description fields
          if ('frontmatter' in entry && entry.frontmatter.description) {
            searchableFields.push(entry.frontmatter.description);
          }

          if ('abstract' in entry && entry.abstract) {
            searchableFields.push(entry.abstract);
          }

          if ('summary' in entry && entry.summary) {
            searchableFields.push(entry.summary);
          }

          // Check text fields or tags
          return (
            searchableFields.some(matchesString) ||
            ('tags' in entry && matchesTags(entry.tags))
          );
        };

        const includePosts = contentType === 'all' || contentType === 'posts';
        const includeTalks = contentType === 'all' || contentType === 'talks';
        const includeWorkshops =
          contentType === 'all' || contentType === 'workshops';

        const [posts, talks, workshops] = await Promise.all([
          includePosts
            ? dataSources.getAllPublishedPosts()
            : Promise.resolve([]),
          includeTalks ? dataSources.getAllTalks() : Promise.resolve([]),
          includeWorkshops
            ? dataSources.getAllWorkshops()
            : Promise.resolve([]),
        ]);

        if (includePosts) {
          results.push(
            ...posts
              .filter(matchesEntry)
              .map((post) => ({ type: 'post', ...post })),
          );
        }

        if (includeTalks) {
          results.push(
            ...talks
              .filter(matchesEntry)
              .map((talk) => ({ type: 'talk', ...talk })),
          );
        }

        if (includeWorkshops) {
          results.push(
            ...workshops.filter(matchesEntry).map((workshop) => ({
              type: 'workshop',
              ...workshop,
            })),
          );
        }

        return createInteractiveTable(results, `Search Results for "${query}"`);
      }

      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';

    return {
      content: [
        {
          text: `Error: ${message}`,
          type: 'text',
        },
      ],
      isError: true,
    };
  }
}
