import { type Page, type Locator } from '@playwright/test';

export class CheckoutOverviewPage {
    readonly page: Page;
    readonly title: Locator;
    readonly checkoutItems: Locator;
    readonly itemTotal: Locator;
    readonly tax: Locator;
    readonly total: Locator;
    readonly finishButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.title = page.getByText('Checkout: Overview', { exact: true });
        this.checkoutItems = page.locator('[data-test="inventory-item"]');
        this.itemTotal = page.locator('[data-test="subtotal-label"]');
        this.tax = page.locator('[data-test="tax-label"]');
        this.total = page.locator('[data-test="total-label"]');
        this.finishButton = page.getByRole('button', { name: 'Finish' });
    }


    async finish() {
        await this.finishButton.click();
    }

    getItem(name: string): Locator {
        return this.checkoutItems.filter({ hasText: name });
    }
}