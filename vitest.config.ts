import react from '@vitejs/plugin-react';
import { availableParallelism } from 'node:os';
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    // Leave room for builds and browser tests in other worktrees.
    maxWorkers: Math.min(3, availableParallelism()),
    exclude: ['**/node_modules/**', '**/e2e/**'],
    projects: [
      {
        extends: true,
        test: {
          name: 'node',
          include: ['**/*.{test,spec}.?(c|m)[jt]s'],
        },
      },
      {
        extends: true,
        test: {
          name: 'dom',
          include: ['**/*.{test,spec}.?(c|m)[jt]sx'],
          environment: 'jsdom',
          setupFiles: ['./vitest.setup.ts'],
        },
      },
    ],
    env: {
      TURSO_DATABASE_URL: 'file:test.db',
      TURSO_AUTH_TOKEN: 'test-token',
    },
  },
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, '.'),
      'content-collections': resolve(
        import.meta.dirname,
        '__mocks__/content-collections.ts',
      ),
    },
  },
});
