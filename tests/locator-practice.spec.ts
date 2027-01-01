import { test, expect } from '@playwright/test';


// Level 1

test('basic locators', async ({ page }) => {
    // login
    await page.goto('https://www.saucedemo.com');
    await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    // checking url
    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
    // checking products and title are visible, i.e. that the page is correct
    await expect(page.getByText('Products')).toBeVisible();
    await expect(page.getByText('Swag Labs')).toBeVisible();
    // checking the backpack image is present
    await expect(page.getByAltText('Sauce Labs Backpack')).toBeVisible();
    // changing the sort by options
    await page.getByRole('combobox', { name: 'Sort Products' }).selectOption('lohi');
    // setting the lowest price on the page
    const lowestPrice = page.locator('[data-test="inventory-item-price"]').first();
    // expecting it to be 7.99
    await expect(lowestPrice).toHaveText('$7.99');
    // clicking the onesie button to go to the product page
    await page.getByText('Sauce Labs Onesie', { exact: true }).click();
    // checking product url, button for back to products and the text on the site
    await expect(page).toHaveURL(/inventory-item/);
    await expect(page.getByText('Sauce Labs Onesie', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Back to products' })).toBeVisible();
})



// Level 2

test('narrowing down', async ({ page }) => {
    // logging in
    await page.goto('https://www.saucedemo.com');
    await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    // count the add to cart buttons
    await expect(page.getByRole('button', { name: "Add to cart" })).toHaveCount(6);
    // click the add to cart for the bike light, filtering is important
    const bikeLight = page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Bike Light' });
    await bikeLight.getByRole('button', { name: 'Add to cart' }).click();
    // checking result
    await expect(page.getByRole('button', { name: "Add to cart" })).toHaveCount(5);
    await expect(bikeLight.getByRole('button', { name: "Remove" })).toBeVisible();
    // check the price is 9.99
    await expect(bikeLight.locator('[data-test="inventory-item-price"]')).toHaveText('$9.99');
})



// Level 3, my attempt


test('cart and menu', async ({ page }) => {
    // logging in
    await page.goto('https://www.saucedemo.com');
    await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    // add bike light to the cart
    const bikeLight = page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Bike Light' });
    await bikeLight.getByRole('button', { name: 'Add to cart' }).click();
    // checking result 
    await expect(page.getByRole('button', { name: "Add to cart" })).toHaveCount(5);
    await expect(bikeLight.getByRole('button', { name: "Remove" })).toBeVisible();
    // checking cart icon has a 1 icon
    await expect(page.getByRole('button', { name: 'Cart, 1 items', exact: true })).toBeVisible();
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
    // click button to go to cart
    await page.getByRole('button', { name: 'Cart, 1 items', exact: true }).click();
    // click checkout
    await page.getByRole('button', { name: 'Checkout', exact: true }).click();
    // verify checkout form present
    await expect(page.getByRole('textbox', { name: 'First Name' })).toBeVisible();
    // open menu
    await page.getByRole('button', { name: 'Open Menu', exact: true }).click();
    // Logout
    await page.getByRole('button', { name: 'Logout', exact: true }).click();
    // verify login page given
    await expect(page.getByRole('textbox', { name: 'Username' })).toBeVisible();
})


// Level 3 model answer

test('level 3: cart and menu', async ({ page }) => {
  // Log in
  await page.goto('https://www.saucedemo.com');
  await page.getByRole('textbox', { name: 'Username' }).fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();

  // Add the Bike Light (setup only; Level 2 already checks the buttons change)
  const bikeLight = page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Bike Light' });
  await bikeLight.getByRole('button', { name: 'Add to cart' }).click();

  // Cart badge: general locator for the cart, specific count in the checks.
  // Check what screen reader users hear AND what sighted users see.
  // Note: "1 items" should be "1 item" (minor content bug).
  const cartButton = page.getByRole('button', { name: /Cart/ });
  await expect(cartButton).toHaveAccessibleName('Cart, 1 items');
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

  // Go to the cart (it navigates like a link but is marked up as a button: accessibility note)
  await cartButton.click();
  await expect(page).toHaveURL(/cart/);
  await expect(page.getByText('Sauce Labs Bike Light')).toBeVisible();

  // Checkout opens the customer details form
  await page.getByRole('button', { name: 'Checkout' }).click();
  await expect(page).toHaveURL(/checkout-step-one/);
  await expect(page.getByRole('textbox', { name: 'First Name' })).toBeVisible();

  // Log out from the menu (the menu button's name is hidden text read by screen readers)
  await page.getByRole('button', { name: 'Open Menu' }).click();
  await page.getByRole('button', { name: 'Logout' }).click();
  await expect(page).toHaveURL('https://www.saucedemo.com/');
  await expect(page.getByRole('textbox', { name: 'Username' })).toBeVisible();
});