import { test, expect } from '@playwright/test';

test('standard user can log in', async ({ page }) => {
  // 1. Go to the login page
  await page.goto('https://www.saucedemo.com');
  // 2. Fill in the username
  await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
  // 3. Fill in the password
  await page.getByPlaceholder('Password').fill('secret_sauce');
  // 4. Click the Login button
  await page.getByRole('button', { name: 'Login'}).click();
  // 5. Check you've arrived on the Products page
  await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
  await expect(page.getByText('Products')).toBeVisible();
});