import { type Page, type Locator } from '@playwright/test';


export class CheckoutCompletePage {
    readonly page: Page
    readonly title: Locator
    readonly thankYouMessage: Locator
    readonly backHomeButton: Locator



    constructor(page: Page) {
        this.page = page;
        this.title = page.getByText('Checkout: Complete!', { exact: true });
        this.thankYouMessage = page.getByText('Thank you for your order!', { exact: true });
        this.backHomeButton = page.getByRole('button', { name: 'Back Home'} );
    }

    async backHome(){
        await this.backHomeButton.click();
    }
}