import { type Page, type Locator } from '@playwright/test';


export class CheckoutInfoPage {
    readonly page: Page;
    readonly checkoutTitle: Locator;
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly zipInput: Locator;
    readonly continueButton: Locator;
    readonly errorMessage: Locator;


    constructor(page: Page) {
        this.page = page;
        this.checkoutTitle = page.getByText('Checkout: Your Information', { exact: true });
        this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
        this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
        this.zipInput = page.getByRole('textbox', { name: 'Zip/Postal Code' });
        this.continueButton = page.getByRole('button', { name: 'Continue' });
        this.errorMessage = page.locator('[data-test="error"]');
    };


    async fillInfo(firstName: string, lastName: string, postalCode: string) {
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.zipInput.fill(postalCode);
    };

    async clickContinueButton() {
        await this.continueButton.click();
    };

}