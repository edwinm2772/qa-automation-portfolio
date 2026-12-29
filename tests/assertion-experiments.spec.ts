import { test, expect } from '@playwright/test';

test("retrying", async ({ page }) => {
    // logging in
    await page.goto('https://www.saucedemo.com');
    await page.getByRole('textbox', { name: 'Username' }).fill('performance_glitch_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();


    await expect(page.getByText('Products')).toBeVisible({ timeout: 15000 });       // retries
    expect(await page.getByText('Products').isVisible()).toBe(true); // checks once


});


test('Soft assertions', { tag: '@known-bug' }, async ({ page }) => {
    test.fail();
    // logging in
    await page.goto('https://www.saucedemo.com');
    await page.getByRole('textbox', { name: 'Username' }).fill('performance_glitch_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    // soft assertions
    await expect.soft(page.getByText('Swag Labs')).toBeVisible(); //should pass
    await expect.soft(page.getByRole('button', { name: "Add to cart" })).toHaveCount(10); //should fail
    await expect.soft(page.getByAltText('Sauce Labs Backpack')).toBeVisible();//should pass
    await expect.soft(page.getByRole('combobox', { name: 'Sort Products' })).toBeVisible();//should pass
    await expect.soft(page.getByRole('button', { name: 'Open Menu111', exact: true })).toBeVisible();




});