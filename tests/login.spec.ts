import { test, expect } from '@playwright/test';

test('standard user can log in', async ({ page }) => {
  // 1. Go to the login page
  await page.goto('https://www.saucedemo.com');
  // 2. Fill in the username
  await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
  // 3. Fill in the password
  await page.getByPlaceholder('Password').fill('secret_sauce');
  // 4. Click the Login button
  await page.getByRole('button', { name: 'Login' }).click();
  // 5. Check you've arrived on the Products page
  await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
  await expect(page.getByText('Products')).toBeVisible();
});


test('locked out user sees an error and stays on the login page', async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  await page.getByRole('textbox', { name: 'Username' }).fill('locked_out_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();

  // Check the error first: it proves the login attempt has finished
  const error = page.locator('[data-test="error"]');
  await expect(error).toContainText('locked out');

  // Then confirm we were NOT logged in
  await expect(page).toHaveURL('https://www.saucedemo.com/');
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});

test('User types in the wrong password and recieves an error message', async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
  await page.getByPlaceholder('Password').fill('wrong_password');
  await page.getByRole('button', { name: 'Login' }).click();

  // Check the error first:
  const error = page.locator('[data-test="error"]');
  await expect(error).toContainText('do not match');

  // confirm page same
  await expect(page).toHaveURL('https://www.saucedemo.com');
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});


test('User leaves the username empty and receives an error message', async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  // error checking
  const error = page.locator('[data-test="error"]');
  await expect(error).toContainText('Username is required');
  // confirm page same
  await expect(page).toHaveURL('https://www.saucedemo.com');
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});

test("User doesn't fill in password field and receives an error message", async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
  await page.getByRole('button', { name: 'Login' }).click();
  // error checking
  const error = page.locator('[data-test="error"]');
  await expect(error).toContainText('Password is required');
  // confirm page same
  await expect(page).toHaveURL('https://www.saucedemo.com');
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});


test('User can close error message', async ({ page }) => {
  await page.goto('https://www.saucedemo.com');
  await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
  await page.getByRole('button', { name: 'Login' }).click();
  // check error is visible
  const error = page.locator('[data-test="error"]');
  await expect(error).toContainText('Password is required');
  // user clicks to dismiss error
  await page.getByRole('button', { name: 'Dismiss error' }).click();
  // error message no longer visible
  await expect(error).toBeHidden(); //not.tobevisible() also ok, but hidden reads better
  // don't need to check still on login page
});