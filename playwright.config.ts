import { defineConfig, devices } from '@playwright/test';

const base = process.env.BASE_PATH ?? '/demo-repo';
const siteUrl = `http://localhost:4173${base}/`;

/** Runs against the built site, served under a sub-path the way GitHub Pages does it. */
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  fullyParallel: true,
  maxFailures: 8,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: { actionTimeout: 8_000, baseURL: siteUrl, channel: 'chrome', trace: 'on-first-retry', screenshot: 'only-on-failure', timezoneId: 'Africa/Johannesburg' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: { command: 'node tests/e2e/pages-server.mjs', url: siteUrl, env: { BASE_PATH: base }, reuseExistingServer: !process.env.CI },
});
