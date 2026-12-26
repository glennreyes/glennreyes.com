import { execFileSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

import { z } from 'zod';

const query = `
  query Preview($sha: GitObjectID!) {
    repository(owner: "glennreyes", name: "glennreyes.com") {
      object(oid: $sha) {
        ... on Commit {
          deployments(
            first: 1
            environments: ["Preview"]
            orderBy: { field: CREATED_AT, direction: DESC }
          ) {
            nodes {
              latestStatus { state environmentUrl }
            }
          }
        }
      }
    }
  }
`;

const deployments = z.array(
  z.object({
    latestStatus: z
      .object({
        state: z.string(),
        environmentUrl: z.string().nullable(),
      })
      .nullable(),
  }),
);

function previewStatus(sha: string) {
  const output = execFileSync(
    'gh',
    [
      'api',
      'graphql',
      '-f',
      `query=${query}`,
      '-f',
      `sha=${sha}`,
      '--jq',
      '.data.repository.object.deployments.nodes',
    ],
    { encoding: 'utf8', timeout: 15_000 },
  );
  return deployments.parse(JSON.parse(output))[0]?.latestStatus ?? null;
}

export async function waitForPreview(sha: string) {
  const deadline = Date.now() + 180_000;
  do {
    const status = previewStatus(sha);
    if (status?.state === 'SUCCESS') {
      const url = z
        .url({ protocol: /^https$/ })
        .safeParse(status.environmentUrl);
      if (!url.success) {
        throw new Error(`Missing HTTPS preview URL for ${sha}`);
      }
      return url.data;
    }
    if (
      status !== null &&
      !['PENDING', 'QUEUED', 'IN_PROGRESS', 'WAITING'].includes(status.state)
    ) {
      throw new Error(`Preview for ${sha} ended with ${status.state}`);
    }
    await delay(5000);
  } while (Date.now() < deadline);
  throw new Error(`Timed out waiting for a Preview deployment for ${sha}`);
}

if (import.meta.main) {
  const sha = execFileSync('git', ['rev-parse', 'HEAD'], {
    encoding: 'utf8',
  }).trim();
  process.stdout.write(`${await waitForPreview(sha)}\n`);
}
