import { defineConfig, devices } from '@playwright/test';

const port = process.env.PLAYWRIGHT_PORT ?? '3411';
const baseURL = `http://127.0.0.1:${port}`;

const chromium = {
  name: 'chromium',
  use: { ...devices['Desktop Chrome'] },
};
const webkit = {
  name: 'webkit',
  testMatch: ['**/preview-assets.spec.ts', '**/view-transitions.spec.ts'],
  use: { ...devices['Desktop Safari'] },
};

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 3,
  reporter: 'html',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  // Start the timing-sensitive WebKit tests early so one worker can run
  // them alongside Chromium without competing with other WebKit sessions.
  projects: process.env.CI
    ? [{ ...webkit, workers: 1 }, chromium]
    : [chromium, webkit],
  webServer: {
    command:
      process.env.PLAYWRIGHT_BUILD === '1'
        ? `PORT=${port} bun start`
        : `PORT=${port} bun dev`,
    timeout: 120 * 1000,
    url: baseURL,
    reuseExistingServer: false,
  },
});
