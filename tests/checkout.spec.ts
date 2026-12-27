import { test, expect } from '../fixtures/pages';
import { users } from '../data/users';
import { checkoutData } from '../data/checkout';




test('User can buy 2 items', async ({ loginPage, inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage, checkoutCompletePage }) => {
    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);
    await expect(inventoryPage.productsTitle).toBeVisible();

    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.addToCart('Sauce Labs Bike Light');
    await expect(inventoryPage.cartBadge).toHaveText('2');
    
    await inventoryPage.openCart();
    await expect(cartPage.cartTitle).toBeVisible();
    await expect(cartPage.getCartItem('Sauce Labs Backpack')).toBeVisible();
    await expect(cartPage.getCartItem('Sauce Labs Bike Light')).toBeVisible();

    await cartPage.checkout();
    await expect(checkoutInfoPage.checkoutTitle).toBeVisible();
    
    await checkoutInfoPage.fillInfo(checkoutData.standard.FirstName, checkoutData.standard.LastName, checkoutData.standard.Zip);
    await checkoutInfoPage.clickContinueButton();
    await expect(checkoutOverviewPage.title).toBeVisible();
    await expect(checkoutOverviewPage.getItem('Sauce Labs Backpack')).toBeVisible();
    await expect(checkoutOverviewPage.getItem('Sauce Labs Bike Light')).toBeVisible();
    await expect(checkoutOverviewPage.itemTotal).toHaveText('Item total: $39.98');
    await expect(checkoutOverviewPage.tax).toHaveText('Tax: $3.20');
    await expect(checkoutOverviewPage.total).toHaveText('Total: $43.18');

    await checkoutOverviewPage.finish();
    await expect(checkoutCompletePage.title).toBeVisible();
    await expect(checkoutCompletePage.thankYouMessage).toBeVisible();
    await expect(inventoryPage.cartBadge).toBeHidden();

    await checkoutCompletePage.backHome();
    await expect(inventoryPage.productsTitle).toBeVisible();
});

test('item total is rounded to 2 decimal places', async ({ loginPage, inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
    test.fail(true, 'Known bug: item total not rounded to 2 decimal places for some baskets');
    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.addToCart('Sauce Labs Fleece Jacket');
    await inventoryPage.addToCart('Sauce Labs Bike Light');
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.fillInfo(checkoutData.standard.FirstName, checkoutData.standard.LastName, checkoutData.standard.Zip);
    await checkoutInfoPage.clickContinueButton();

    await expect(checkoutOverviewPage.itemTotal).toHaveText('Item total: $59.98');
    await expect(checkoutOverviewPage.tax).toHaveText('Tax: $4.80');
    await expect(checkoutOverviewPage.total).toHaveText('Total: $64.78');

});

