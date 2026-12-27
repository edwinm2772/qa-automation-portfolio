import { type Page, type Locator } from '@playwright/test';



/*
the "Products" title
the cart badge
the cart link (the basket icon, top right)
a method that returns one product's card given its name. Hint: you already did this with .filter() in debug tests 2 and 3. A method can return a Locator.
addToCart(productName). Hint: reuse the card method.
openCart()
*/


export class InventoryPage {
    readonly page: Page;
    readonly productsTitle: Locator;
    readonly cartBadge: Locator;
    readonly cartButton: Locator;
    readonly inventoryItems: Locator;



    constructor(page: Page) {
        this.page = page;
        this.productsTitle = page.getByText('Products', { exact: true });
        this.cartBadge = page.locator('[data-test="shopping-cart-badge"]')
        this.cartButton = page.getByRole('button', { name: /^Cart/ });
        this.inventoryItems = page.locator('[data-test="inventory-item"]');

    }



    getItemCard(productName: string): Locator {
        return this.inventoryItems.filter({ hasText: productName });
    }

    getRemoveButton(productName: string): Locator {
        const card = this.getItemCard(productName);
        return card.getByRole('button', { name: 'Remove' });
    }


    async addToCart(productName: string) {
        const card = this.getItemCard(productName);
        await card.getByRole('button', { name: 'Add to cart' }).click();
    }


    async openCart() {
        await this.cartButton.click();
    }




}
