// Import Playwright's test runner and assertion library (installed via npm)
import { test, expect } from '@playwright/test';

// test(name, function): Playwright runs the function and passes in tools.
// { page } takes out a fresh, isolated browser tab for this test.
test('has title', async ({ page }) => {
  // Open the page and wait for it to load
  await page.goto('https://playwright.dev/');

  // The tab title must contain "Playwright" (/.../ is a pattern, not an exact match).
  // expect retries for up to 5 seconds before failing.
  await expect(page).toHaveTitle(/Playwright/);
});

test('get started link', async ({ page }) => {
  await page.goto('https://playwright.dev/');

  // Find the link by role and accessible name, the same way a screen reader would
  await page.getByRole('link', { name: 'Get started' }).click();

  // Proves the click worked: we've landed on the Installation page
  await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
});