import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'test',
  testIgnore: '**/longmemory.spec.js',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { viewport: { width: 800, height: 600 } },
  projects: ['chromium', 'firefox', 'webkit'].map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
});
