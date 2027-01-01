import { test, expect } from '../fixtures/pages';
import { users } from '../data/users';




  test.describe('login', () => {
    test.beforeEach(async ({ loginPage }) => {
      await loginPage.goto();
    });


    test('standard user can log in', async ({ page, loginPage, inventoryPage }) => {
      await loginPage.login(users.standard.username, users.standard.password);

      await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
      await expect(inventoryPage.productsTitle).toBeVisible();
    });

    test('locked out user sees an error and stays on the login page', async ({ page, loginPage }) => {
      await loginPage.login(users.lockedOut.username, users.standard.password);

      await expect(loginPage.error).toContainText('locked out');
      await expect(page).toHaveURL('https://www.saucedemo.com/');
      await expect(loginPage.loginButton).toBeVisible();
    });

    test('user types in the wrong password and receives an error message', { tag: '@smoke' }, async ({ page, loginPage }) => {
      await loginPage.login(users.standard.username, 'wrong_password');

      await expect(loginPage.error).toContainText('do not match');
      await expect(page).toHaveURL('https://www.saucedemo.com/');
      await expect(loginPage.loginButton).toBeVisible();
    });

    test('user leaves the username empty and receives an error message', async ({ page, loginPage }) => {
      await loginPage.login('', users.standard.password);

      await expect(loginPage.error).toContainText('Username is required');
      await expect(page).toHaveURL('https://www.saucedemo.com/');
      await expect(loginPage.loginButton).toBeVisible();
    });

    test("user doesn't fill in password field and receives an error message", async ({ page, loginPage }) => {
      await loginPage.login(users.standard.username, '');

      await expect(loginPage.error).toContainText('Password is required');
      await expect(page).toHaveURL('https://www.saucedemo.com/');
      await expect(loginPage.loginButton).toBeVisible();
    });


    test('user can close error message', async ({ loginPage }) => {
      await loginPage.login(users.standard.username, '');

      await expect(loginPage.error).toContainText('Password is required');
      await loginPage.dismissErrorButton.click();
      await expect(loginPage.error).toBeHidden();
    });

  });



