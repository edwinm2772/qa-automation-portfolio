import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';



test('adding the backpack updates its button and the cart badge', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.addToCart('Sauce Labs Backpack');

    await expect(inventoryPage.getRemoveButton('Sauce Labs Backpack')).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText('1');

});