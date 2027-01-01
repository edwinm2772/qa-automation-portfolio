import { test, expect, type Page } from '@playwright/test';

// Day 6 debugging challenge: six broken tests, now fixed.
// The comment above each test says what was wrong and what type of bug it was.

async function login(page: Page, username: string, password = 'secret_sauce') {
  await page.goto('https://www.saucedemo.com');
  await page.getByRole('textbox', { name: 'Username' }).fill(username);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();
}

// Test bug: the button's accessible name is "Login", not "Log in".
test('1. standard user can log in', async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/inventory/);
});

// Test bug: there are 6 "Add to cart" buttons (strict mode violation).
// Narrowed to the backpack's card first.
test('2. adding the backpack shows 1 in the cart badge', async ({ page }) => {
  await login(page, 'standard_user');
  const backpack = page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Backpack' });
  await backpack.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
});

// Test bug: the requirement is $29.99, so the expected value was wrong.
test('3. the backpack costs $29.99', async ({ page }) => {
  await login(page, 'standard_user');
  const backpack = page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Backpack' });
  await expect(backpack.locator('[data-test="inventory-item-price"]')).toHaveText('$29.99');
});

// Two test bugs: the username typo meant login failed, and /saucedemo/ matches
// every page, so the test passed wrongly. Fixed the data and made the check
// specific (confirmed it goes red with the typo put back).
test('4. standard user lands on the products page', async ({ page }) => {
  await login(page, 'standard_user');
  await expect(page).toHaveURL(/inventory/);
  await expect(page.getByText('Products')).toBeVisible();
});

// App bug: problem_user sees placeholder images (sl-404) instead of product photos.
// The test is right, so it stays. test.fail() keeps CI green until the bug is fixed;
// if the app gets fixed, this test will start failing to tell me.
test('5. problem user sees the real backpack image', { tag: '@known-bug' }, async ({ page }) => {
  // BUG-01 (docs/bugs.md). test.fail() is just before the bug check, on purpose.
  await login(page, 'problem_user');
  // Proves the products page loaded with the image, so a setup failure is reported as a real failure
  await expect(page.getByAltText('Sauce Labs Backpack')).toBeVisible();

  test.fail(true, 'Known bug: problem_user sees placeholder product images');
  await expect(page.getByAltText('Sauce Labs Backpack')).toHaveAttribute('src', /backpack/);
});

// Test bug: a 3-second test timeout is the wrong tool for "can log in".
// The ~5 second login is a separate performance issue, reported on its own.
test('6. performance glitch user can log in', async ({ page }) => {
  await login(page, 'performance_glitch_user');
  await expect(page).toHaveURL(/inventory/);
});
