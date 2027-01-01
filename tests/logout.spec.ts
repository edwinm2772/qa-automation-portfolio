import { test, expect } from '../fixtures/pages';
import { users } from '../data/users';

// The error shows the page's path without its query string
const protectedPages = [
    { url: '/inventory.html', pathInError: '/inventory.html' },
    { url: '/cart.html', pathInError: '/cart.html' },
    { url: '/checkout-step-one.html', pathInError: '/checkout-step-one.html' },
    { url: '/checkout-step-two.html', pathInError: '/checkout-step-two.html' },
    { url: '/checkout-complete.html', pathInError: '/checkout-complete.html' },
    { url: '/inventory-item.html?id=4', pathInError: '/inventory-item.html' },
];

test.describe('logout', () => {
    test.beforeEach(async ({ loginPage }) => {
        await loginPage.goto();
        await loginPage.login(users.standard.username, users.standard.password);
    });

    test('logging out from the products page shows the login form', async ({ inventoryPage, headerMenu, loginPage }) => {
        await expect(inventoryPage.productsTitle).toBeVisible();
        await headerMenu.logout();

        await expect(loginPage.usernameInput).toBeVisible();
        await expect(loginPage.passwordInput).toBeVisible();
        await expect(loginPage.loginButton).toBeVisible();
    });

    test('logging out from the cart page shows the login form', async ({ inventoryPage, cartPage, headerMenu, loginPage }) => {
        await inventoryPage.openCart();
        await expect(cartPage.cartTitle).toBeVisible();
        await headerMenu.logout();

        await expect(loginPage.usernameInput).toBeVisible();
        await expect(loginPage.passwordInput).toBeVisible();
        await expect(loginPage.loginButton).toBeVisible();
    });

    // Open question Q3: should the cart belong to the account or the browser?
    test('logging back in as the same user keeps the item in the cart', async ({ inventoryPage, cartPage, headerMenu, loginPage }) => {
        await inventoryPage.addToCart('Sauce Labs Backpack');
        await headerMenu.logout();
        await loginPage.login(users.standard.username, users.standard.password);
        await expect(inventoryPage.productsTitle).toBeVisible();
        await inventoryPage.openCart();

        await expect(cartPage.getCartItem('Sauce Labs Backpack')).toBeVisible();
    });

    test.describe('after logging out', () => {
        test.beforeEach(async ({ headerMenu, loginPage }) => {
            await headerMenu.logout();
            // Make sure the logout has finished before navigating again
            await expect(loginPage.loginButton).toBeVisible();
        });

        test('pressing the browser back button shows the login page with an error', async ({ page, loginPage }) => {
            await page.goBack();

            await expect(loginPage.error).toHaveText("Epic sadface: You can only access '/inventory.html' when you are logged in.");
            await expect(loginPage.loginButton).toBeVisible();
        });

        for (const { url, pathInError } of protectedPages) {
            test(`going directly to ${url} shows the login page with an error`, async ({ page, loginPage }) => {
                await page.goto(url);

                await expect(loginPage.error).toHaveText(`Epic sadface: You can only access '${pathInError}' when you are logged in.`);
                await expect(loginPage.loginButton).toBeVisible();
            });
        }
    });
});

test.describe('logout and switching user', () => {
    test.beforeEach(async ({ loginPage }) => {
        await loginPage.goto();
        await loginPage.login(users.performanceGlitch.username, users.performanceGlitch.password);
    });

    // BUG-04
    test('logging in as a different user shows an empty cart', { tag: '@known-bug' }, async ({ inventoryPage, headerMenu, loginPage }) => {
        await inventoryPage.addToCart('Sauce Labs Bike Light');
        await expect(inventoryPage.cartBadge).toHaveText('1');
        await headerMenu.logout();
        await loginPage.login(users.standard.username, users.standard.password);
        await expect(inventoryPage.productsTitle).toBeVisible();

        // Called here, not at the top, so a failure in the steps above is still reported as a real failure
        test.fail(true, "Known bug: the previous user's item is in the cart");
        await expect(inventoryPage.cartBadge).toBeHidden();
    });
});
