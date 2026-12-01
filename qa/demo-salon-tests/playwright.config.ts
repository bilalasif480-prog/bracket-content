import { defineConfig, devices } from '@playwright/test';

// PW_CHROMIUM: optional path to an already-installed Chromium (used in the cloud and on the dashboard server).
const executablePath = process.env.PW_CHROMIUM || undefined;

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1, // one browser at a time, so the live view shows one check at a time
  retries: 0,
  timeout: 30_000,
  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],
  use: {
    // The address the checks open. This demo pack checks the Demo Salon site that comes with it
    // (start it with `npm run demo-site`). In a real client pack this default is the client's live website.
    baseURL: process.env.BASE_URL || 'http://127.0.0.1:4100',
    video: 'on',
    screenshot: 'on',
    trace: 'retain-on-failure',
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { ...devices['iPhone 13'], browserName: 'chromium', viewport: { width: 390, height: 844 } } },
  ],
});
