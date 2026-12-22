import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';



test('adding the backpack updates its button and the cart badge', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.addToCart('Sauce Labs Backpack');

    await expect(inventoryPage.getRemoveButton('Sauce Labs Backpack')).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText('1');

});


/*
Adding two items makes the badge show 2
Opening the cart lists the backpack
Removing the backpack empties the cart, and the badge disappears
*/


test('adding two items makes the cart badge show 2', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.addToCart('Sauce Labs Bike Light');

    await expect(inventoryPage.getRemoveButton('Sauce Labs Backpack')).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText('2');
});



test('Adding the backpack to the cart, then opening the cart shows the backpack', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.cartButton.click();

    await expect(cartPage.cartTitle).toBeVisible();
    await expect(cartPage.getCartItem('Sauce Labs Backpack')).toBeVisible();
});


test('Removing backpack empties the cart, and the badge text disappears', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.cartButton.click();
    await cartPage.removeItem('Sauce Labs Backpack');

    await expect(cartPage.getCartItem('Sauce Labs Backpack')).toBeHidden();
    await expect(inventoryPage.cartBadge).toBeHidden();
})