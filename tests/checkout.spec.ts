import { test, expect } from '../fixtures/pages';
import { users } from '../data/users';
import { checkoutData } from '../data/checkout';



test.describe('Checkout Journey', () => {
    test('User can buy 2 items', async ({ loginPage, inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage }) => {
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


test.describe('Checkout bugs', () => {
    test('item total is rounded to 2 decimal places', async ({ loginPage, inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
        test.fail(true, 'Known bug: item total not rounded to 2 decimal places for some baskets');
        await loginPage.goto();
        await loginPage.login(users.standard.username, users.standard.password);
        await inventoryPage.addToCart('Sauce Labs Fleece Jacket');
        await inventoryPage.addToCart('Sauce Labs Bike Light');
        await inventoryPage.openCart();
        await cartPage.checkout();
        await checkoutInfoPage.fillInfo(checkoutData.validCustomer.firstName, checkoutData.validCustomer.lastName, checkoutData.validCustomer.zip);
        await checkoutInfoPage.continueToOverview();

        await expect(checkoutOverviewPage.itemTotal).toHaveText('Item total: $59.98');
    });
});

