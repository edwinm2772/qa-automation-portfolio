import { test, expect } from '../fixtures/pages';
import { users } from '../data/users';

test.describe('cart', () => {
    test.beforeEach(async ({ loginPage }) => {
        await loginPage.goto();
        await loginPage.login(users.standard.username, users.standard.password);
    });

    test('adding the backpack updates its button and the cart badge', async ({ inventoryPage }) => {
        await inventoryPage.addToCart('Sauce Labs Backpack');

        await expect(inventoryPage.getRemoveButton('Sauce Labs Backpack')).toBeVisible();
        await expect(inventoryPage.cartBadge).toHaveText('1');
    });

    test('adding two items makes the cart badge show 2', async ({ inventoryPage }) => {
        await inventoryPage.addToCart('Sauce Labs Backpack');
        await inventoryPage.addToCart('Sauce Labs Bike Light');

        await expect(inventoryPage.cartBadge).toHaveText('2');
    });

    test('adding the backpack to the cart, then opening the cart shows the backpack', async ({ inventoryPage, cartPage }) => {
        await inventoryPage.addToCart('Sauce Labs Backpack');
        await inventoryPage.openCart();

        await expect(cartPage.cartTitle).toBeVisible();
        await expect(cartPage.getCartItem('Sauce Labs Backpack')).toBeVisible();
    });

    test('removing backpack removes it from the cart, and the badge text disappears', { tag: '@smoke' }, async ({ inventoryPage, cartPage }) => {
        await inventoryPage.addToCart('Sauce Labs Backpack');
        await inventoryPage.openCart();
        await cartPage.removeItem('Sauce Labs Backpack');

        await expect(cartPage.getCartItem('Sauce Labs Backpack')).toBeHidden();
        await expect(inventoryPage.cartBadge).toBeHidden();
    });

    test('sorting by low to high works as intended', { tag: '@smoke' }, async ({ inventoryPage }) => {
        await inventoryPage.sortBy('lohi');
        const prices = await inventoryPage.getPrices();
        const sortedPrices = prices.toSorted((a, b) => a - b);
        expect(prices).toEqual(sortedPrices);
    });

    test('sorting by high to low works as intended', async ({ inventoryPage }) => {
        await inventoryPage.sortBy('hilo');
        const prices = await inventoryPage.getPrices();
        const sortedPrices = prices.toSorted((a, b) => b - a);
        expect(prices).toEqual(sortedPrices);
    });

});

