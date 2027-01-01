import { test, expect } from '../fixtures/pages';
import { users } from '../data/users';
import { checkoutData } from '../data/checkout';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';



test.describe('checkout journey', () => {
    test('user can buy 2 items', { tag: '@smoke' }, async ({ loginPage, inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage }) => {
        await test.step('Log in', async () => {
            await loginPage.goto();
            await loginPage.login(users.standard.username, users.standard.password);
            await expect(inventoryPage.productsTitle).toBeVisible();
        });

        await test.step('Add 2 items to the cart', async () => {
            await inventoryPage.addToCart('Sauce Labs Backpack');
            await inventoryPage.addToCart('Sauce Labs Bike Light');
            await expect(inventoryPage.cartBadge).toHaveText('2');
        });

        await test.step('Go to the cart page', async () => {
            await inventoryPage.openCart();
            await expect(cartPage.cartTitle).toBeVisible();
            await expect(cartPage.getCartItem('Sauce Labs Backpack')).toBeVisible();
            await expect(cartPage.getCartItem('Sauce Labs Bike Light')).toBeVisible();
        });

        await test.step('Go to the checkout page', async () => {
            await cartPage.checkout();
            await expect(checkoutInfoPage.title).toBeVisible();
        });

        await test.step('Fill in checkout data, and check details correct', async () => {
            await checkoutInfoPage.fillInfo(checkoutData.validCustomer.firstName, checkoutData.validCustomer.lastName, checkoutData.validCustomer.zip);
            await checkoutInfoPage.continueToOverview();
            await expect(checkoutOverviewPage.title).toBeVisible();
            await expect(checkoutOverviewPage.getItem('Sauce Labs Backpack')).toBeVisible();
            await expect(checkoutOverviewPage.getItem('Sauce Labs Bike Light')).toBeVisible();
            await expect(checkoutOverviewPage.itemTotal).toHaveText('Item total: $39.98');
            await expect(checkoutOverviewPage.tax).toHaveText('Tax: $3.20');
            await expect(checkoutOverviewPage.total).toHaveText('Total: $43.18');
        });

        await test.step('Finish checking out', async () => {
            await checkoutOverviewPage.finish();
            await expect(checkoutCompletePage.title).toBeVisible();
            await expect(checkoutCompletePage.thankYouMessage).toBeVisible();
            await expect(inventoryPage.cartBadge).toBeHidden();
        });

        await test.step('Go back to the products page', async () => {
            await checkoutCompletePage.backHome();
            await expect(inventoryPage.productsTitle).toBeVisible();
        });
    });
});


test.describe('checkout bugs', () => {
    test('item total is rounded to 2 decimal places', { tag: '@known-bug' }, async ({ loginPage, inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
        // BUG-02 (docs/bugs.md). test.fail() is just before the bug check, on purpose.
        await loginPage.goto();
        await loginPage.login(users.standard.username, users.standard.password);
        await inventoryPage.addToCart('Sauce Labs Fleece Jacket');
        await inventoryPage.addToCart('Sauce Labs Bike Light');
        await inventoryPage.openCart();
        await cartPage.checkout();
        await checkoutInfoPage.fillInfo(checkoutData.validCustomer.firstName, checkoutData.validCustomer.lastName, checkoutData.validCustomer.zip);
        await checkoutInfoPage.continueToOverview();
        // Proves the overview loaded, so a setup failure is reported as a real failure
        await expect(checkoutOverviewPage.title).toBeVisible();

        test.fail(true, 'Known bug: item total not rounded to 2 decimal places for some baskets');
        await expect(checkoutOverviewPage.itemTotal).toHaveText('Item total: $59.98');
    });
});



test.describe('checkout information form validation', () => {
    test.beforeEach(async ({ loginPage, inventoryPage, cartPage, checkoutInfoPage }) => {
        await loginPage.goto();
        await loginPage.login(users.standard.username, users.standard.password);
        await inventoryPage.addToCart('Sauce Labs Fleece Jacket');
        await inventoryPage.openCart();
        await cartPage.checkout();
        await expect(checkoutInfoPage.title).toBeVisible();
    });

    const errorCases = [
        { name: 'first name missing', info: { ...checkoutData.validCustomer, firstName: '' }, error: 'Error: First Name is required' },
        { name: 'last name missing', info: { ...checkoutData.validCustomer, lastName: '' }, error: 'Error: Last Name is required' },
        { name: 'zip code missing', info: { ...checkoutData.validCustomer, zip: '' }, error: 'Error: Postal Code is required' },
        { name: 'all fields missing', info: { ...checkoutData.validCustomer, firstName: '', lastName: '', zip: '' }, error: 'Error: First Name is required' },
        { name: 'first and last name missing', info: { ...checkoutData.validCustomer, firstName: '', lastName: '' }, error: 'Error: First Name is required' }
    ];

    for (const c of errorCases) {
        test(`shows an error when ${c.name}`, async ({ checkoutInfoPage }) => {
            await checkoutInfoPage.fillInfo(c.info.firstName, c.info.lastName, c.info.zip);
            await checkoutInfoPage.continueToOverview();

            await expect(checkoutInfoPage.errorMessage).toHaveText(c.error);
        });
    }

    const acceptedCases = [
        { name: '1 character first name', info: { ...checkoutData.validCustomer, firstName: 'A' } },
        { name: '1 character postal code', info: { ...checkoutData.validCustomer, zip: '1' } },
        { name: 'spaces around real text', info: { ...checkoutData.validCustomer, firstName: ' Edwin ' } },
        { name: 'very long input', info: { ...checkoutData.validCustomer, firstName: 'A'.repeat(200) } },
        { name: 'apostrophe in last name', info: { ...checkoutData.validCustomer, lastName: "O'Byrne" } },
        { name: 'hyphen in last name', info: { ...checkoutData.validCustomer, lastName: 'Mary-Anne' } },
        { name: 'accent in first name', info: { ...checkoutData.validCustomer, firstName: 'Zoë' } },
        { name: 'space in last name', info: { ...checkoutData.validCustomer, lastName: 'Mary Anne' } }
    ]

    for (const c of acceptedCases) {
        test(`data validation is accepted when ${c.name}`, async ({ checkoutInfoPage, checkoutOverviewPage }) => {
            await checkoutInfoPage.fillInfo(c.info.firstName, c.info.lastName, c.info.zip);
            await checkoutInfoPage.continueToOverview();

            await expect(checkoutOverviewPage.title).toBeVisible();
        });
    }


    test('filling in the first name with only spaces is not accepted', { tag: '@known-bug' }, async ({ checkoutInfoPage }) => {
        // BUG-03 (docs/bugs.md). test.fail() is just before the bug check, on purpose.
        await checkoutInfoPage.fillInfo('   ', checkoutData.validCustomer.lastName, checkoutData.validCustomer.zip);
        await checkoutInfoPage.continueToOverview();

        test.fail(true, 'Known bug: a first name of only spaces is accepted');
        await expect(checkoutInfoPage.errorMessage).toHaveText('Error: First Name is required');
    });

    test('filling in the postal code with only spaces is not accepted', { tag: '@known-bug' }, async ({ checkoutInfoPage }) => {
        // BUG-03 (docs/bugs.md). test.fail() is just before the bug check, on purpose.
        await checkoutInfoPage.fillInfo(checkoutData.validCustomer.firstName, checkoutData.validCustomer.lastName, '   ');
        await checkoutInfoPage.continueToOverview();

        test.fail(true, 'Known bug: a postal code of only spaces is accepted');
        await expect(checkoutInfoPage.errorMessage).toHaveText('Error: Postal Code is required');
    });

});
