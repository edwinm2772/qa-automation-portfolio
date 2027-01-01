import { type Page, type Locator } from '@playwright/test';


export class HeaderMenu {
    readonly page: Page;
    readonly openMenuButton: Locator;
    readonly logoutButton: Locator;


    constructor(page: Page) {
        this.page = page;
        this.openMenuButton = page.getByRole('button', { name: 'Open Menu' });
        this.logoutButton = page.getByRole('button', { name: 'Logout' });
    }


    async open() {
        await this.openMenuButton.click();
    }

    async logout() {
        await this.open();
        await this.logoutButton.click();
    }
}
