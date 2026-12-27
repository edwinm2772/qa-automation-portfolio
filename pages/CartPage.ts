import { type Page, type Locator } from '@playwright/test';


export class CartPage {
    readonly page: Page;
    readonly checkoutButton: Locator;
    readonly cartItems: Locator;
    readonly continueShoppingButton: Locator;
    readonly cartTitle: Locator;


    constructor(page: Page) {
        this.page = page;
        this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
        this.cartItems = page.locator('[data-test="inventory-item"]');
        this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
        this.cartTitle = page.getByText('Your Cart', { exact: true });
    }


    getCartItem(productName: string): Locator {
        return this.cartItems.filter({ hasText: productName });
    }

    async removeItem(productName: string) {
        const card = this.getCartItem(productName);
        await card.getByRole('button', { name: 'Remove' }).click();
    }

    async checkout(){
        await this.checkoutButton.click();
    };



}
