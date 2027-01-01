# AI review: round 2 (strong prompt)

- **Model:** Claude Opus 5.6 Medium
- **Chat:** new chat, with no project history
- **Area:** logging out (test cases L1–L7)
- **Attached files:** `pages/LoginPage.ts`, `pages/InventoryPage.ts`, `pages/CartPage.ts`, `fixtures/pages.ts`, `data/users.ts`, `tests/cart.spec.ts`

## Prompt

The prompt is shown exactly as sent (in a code block, so its own headings don't mix with this file's).

````markdown
Can you create a set of playwright tests in typescript for logging out on saucedemo.com to add to my existing suite, matching the style and structure of the existing ones.

These are the test cases that I want you to create:
| # | Steps | Expected | Status |
|---|---|---|---|
| L1 | Log in, open the menu, click Logout | The login page, with the login form visible | Confirmed |
| L2 | Log out, then press the browser's Back button | Not the products page: error "Epic sadface: You can only access '/inventory.html' when you are logged in." | Confirmed |
| L3 | Log out, then go to `/inventory.html` directly | Sent back to the login page with the same error | Confirmed |
| L4 | Add an item, log out, log back in as the **same** user | Logging in works again (the products page loads), and the cart still has the item | Confirmed. **Question** (Q3): should the cart belong to the account or the browser? |
| L5 | Reset app state, log in as one user, add an item, log out, log in as a **different** user | The cart is empty | **Bug** (BUG-04): the previous user's item is in the cart |
| L6 | Log out, then go directly to each page that needs a login: `/cart.html`, `/checkout-step-one.html`, `/checkout-step-two.html`, `/checkout-complete.html`, `/inventory-item.html?id=4` | Sent back to the login page with "Epic sadface: You can only access '{page}' when you are logged in." (with that page's path) | Confirmed for all five. The product page's error shows `/inventory-item.html` **without** the `?id=4` |
| L7 | Go to the cart page, then open the menu and click Logout | The login page, with the login form visible | Confirmed |


Notes:
- L5 is a known bug (the previous user's item appears in a different user's cart). L5: log in as performanceGlitch, add the Bike Light, log out, then log in as standard
- L6: the error message shows the page's path without any query string, e.g. '/inventory-item.html', not '/inventory-item.html?id=4'.

## Page HTML
here is some of the html you will need to complete the task
### Menu button (closed)
```html
<button type="button" id="react-burger-menu-btn" style="position: absolute; left: 0px; top: 0px; z-index: 1; width: 100%; height: 100%; margin: 0px; padding: 0px; border-width: medium; border-style: none; border-color: currentcolor; border-image: none; font-size: 0px; background: none; cursor: pointer;">Open Menu</button>
```
### Open menu
```html
<div class="bm-menu" style="height: 100%; box-sizing: border-box; overflow: auto;"><nav class="bm-item-list" style="height: 100%;"><a id="inventory_sidebar_link" class="bm-item menu-item" href="#" data-test="inventory-sidebar-link" role="button" style="display: block;">All Items</a><a id="dynamic_catalog_sidebar_link" class="bm-item menu-item" href="#" data-test="dynamic-catalog-sidebar-link" role="button" aria-expanded="false" aria-controls="dynamic_catalog_submenu" style="display: block;">Dynamic Catalog<span class="submenu-chevron" aria-hidden="true"></span></a><a id="about_sidebar_link" class="bm-item menu-item" href="https://saucelabs.com/" data-test="about-sidebar-link" style="display: block;">About</a><a id="logout_sidebar_link" class="bm-item menu-item" href="#" data-test="logout-sidebar-link" role="button" style="display: block;">Logout</a><a id="reset_sidebar_link" class="bm-item menu-item" href="#" data-test="reset-sidebar-link" role="button" style="display: block;">Reset App State</a></nav></div>
```
### Login error message (after L2/L3)
```html
<h3 data-test="error" role="alert"><button type="button" class="error-button" data-test="error-button" aria-label="Dismiss error"><svg aria-hidden="true" focusable="false" data-prefix="fas" data-icon="xmark" class="svg-inline--fa fa-xmark" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><path fill="currentColor" d="M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z"></path></svg></button>Epic sadface: You can only access '/inventory-item.html' when you are logged in.</h3>
```
### Cart link and badge
```html
<a class="shopping_cart_link" data-test="shopping-cart-link" role="button" aria-label="Cart, 1 items"><span class="shopping_cart_badge" data-test="shopping-cart-badge">1</span></a>
```


## My code

I have also added as uploads the relevant code for the pages that I am using:
pages/LoginPage.ts, pages/InventoryPage.ts, pages/CartPage.ts, fixtures/pages.ts and data/users.ts


The baseurl:`baseURL` in my config is `https://www.saucedemo.com`, so use relative paths like `page.goto('/cart.html')`.

Attached an example set of tests in my style as tests/cart.spec.ts



## Rules
1. Tests import `test` and `expect` from `'../fixtures/pages'` and get page objects through fixtures. Never `new XPage(page)` inside a test.
2. Page objects live in `pages/`: class names in PascalCase, `readonly` Locator properties set in the constructor, `async` action methods. Methods that only return a locator are not `async`.
3. The menu appears on every page, so create it as a component class (e.g. `pages/HeaderMenu.ts`) and add a fixture for it.
4. Locators: `getByRole` with an accessible name, or `data-test` attributes. No CSS classes, XPath or `nth()`.
5. `expect` checks stay in the tests, never in page objects.
6. No fixed waits (`waitForTimeout`).
7. Test data comes from `data/users.ts`. Don't hard-code usernames or passwords.
8. Known bugs: `{ tag: '@known-bug' }` plus `test.fail(true, 'Known bug: <what actually happens>')`.
9. Use a data-driven loop when cases differ only by data (e.g. L6's list of pages).
10. Shared setup goes in `test.describe` + `test.beforeEach`. One behaviour per test.
11. Test names describe the behaviour, in lower case.
12. Use `toHaveText` when the exact text is the requirement.
13. Re-use existing methods, only add new ones where they don't exist

## What I want back
- Every new or changed file, in full, with its path.
- After the code: a list of any assumptions you made.
- If a test needs an element that isn't in the HTML above, say so rather than guessing its locator.
- You can't run these against the site, so don't claim they pass.
````

## Response

I'll write the header menu component, its fixture and the logout spec, then type-check them against your existing files.

I've written logout tests covering L1–L7: two new files and one changed file. They type-check and Playwright lists all 11 new tests, using stand-ins for the three checkout page objects you didn't attach. I haven't run them against the site, so I can't say whether they pass.


### pages/HeaderMenu.ts (new)

```ts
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
```

### fixtures/pages.ts (changed: headerMenu added)

```ts
import { test as base } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { LoginPage } from '../pages/LoginPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage';
import { HeaderMenu } from '../pages/HeaderMenu';

type PageObjects = {
    loginPage: LoginPage;
    inventoryPage: InventoryPage;
    cartPage: CartPage;
    checkoutInfoPage: CheckoutInfoPage
    checkoutOverviewPage: CheckoutOverviewPage
    checkoutCompletePage: CheckoutCompletePage
    headerMenu: HeaderMenu;
};

export const test = base.extend<PageObjects>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    inventoryPage: async ({ page }, use) => {
        await use(new InventoryPage(page));
    },
    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    },
    checkoutInfoPage: async ({ page }, use) => {
        await use(new CheckoutInfoPage(page));
    },
    checkoutOverviewPage: async ({ page }, use) => {
        await use(new CheckoutOverviewPage(page));
    },
    checkoutCompletePage: async ({ page }, use) => {
        await use(new CheckoutCompletePage(page));
    },
    headerMenu: async ({ page }, use) => {
        await use(new HeaderMenu(page));
    }
});


export { expect } from '@playwright/test';
```

### tests/logout.spec.ts (new)

```ts
import { test, expect } from '../fixtures/pages';
import { users } from '../data/users';

// The error shows the page's path without its query string
const protectedPages = [
    { url: '/inventory.html', pathInError: '/inventory.html' },
    { url: '/cart.html', pathInError: '/cart.html' },
    { url: '/checkout-step-one.html', pathInError: '/checkout-step-one.html' },
    { url: '/checkout-step-two.html', pathInError: '/checkout-step-two.html' },
    { url: '/checkout-complete.html', pathInError: '/checkout-complete.html' },
    { url: '/inventory-item.html?id=4', pathInError: '/inventory-item.html' },
];

test.describe('logout', () => {
    test.beforeEach(async ({ loginPage }) => {
        await loginPage.goto();
        await loginPage.login(users.standard.username, users.standard.password);
    });

    test('logging out from the products page shows the login form', async ({ inventoryPage, headerMenu, loginPage }) => {
        await expect(inventoryPage.productsTitle).toBeVisible();
        await headerMenu.logout();

        await expect(loginPage.usernameInput).toBeVisible();
        await expect(loginPage.passwordInput).toBeVisible();
        await expect(loginPage.loginButton).toBeVisible();
    });

    test('logging out from the cart page shows the login form', async ({ inventoryPage, cartPage, headerMenu, loginPage }) => {
        await inventoryPage.openCart();
        await expect(cartPage.cartTitle).toBeVisible();
        await headerMenu.logout();

        await expect(loginPage.usernameInput).toBeVisible();
        await expect(loginPage.passwordInput).toBeVisible();
        await expect(loginPage.loginButton).toBeVisible();
    });

    // Open question Q3: should the cart belong to the account or the browser?
    test('logging back in as the same user keeps the item in the cart', async ({ inventoryPage, cartPage, headerMenu, loginPage }) => {
        await inventoryPage.addToCart('Sauce Labs Backpack');
        await headerMenu.logout();
        await loginPage.login(users.standard.username, users.standard.password);
        await expect(inventoryPage.productsTitle).toBeVisible();
        await inventoryPage.openCart();

        await expect(cartPage.getCartItem('Sauce Labs Backpack')).toBeVisible();
    });

    test.describe('after logging out', () => {
        test.beforeEach(async ({ headerMenu, loginPage }) => {
            await headerMenu.logout();
            // Make sure the logout has finished before navigating again
            await expect(loginPage.loginButton).toBeVisible();
        });

        test('pressing the browser back button shows the login page with an error', async ({ page, loginPage }) => {
            await page.goBack();

            await expect(loginPage.error).toHaveText("Epic sadface: You can only access '/inventory.html' when you are logged in.");
            await expect(loginPage.loginButton).toBeVisible();
        });

        for (const { url, pathInError } of protectedPages) {
            test(`going directly to ${url} shows the login page with an error`, async ({ page, loginPage }) => {
                await page.goto(url);

                await expect(loginPage.error).toHaveText(`Epic sadface: You can only access '${pathInError}' when you are logged in.`);
                await expect(loginPage.loginButton).toBeVisible();
            });
        }
    });
});

test.describe('logout and switching user', () => {
    test.beforeEach(async ({ loginPage }) => {
        await loginPage.goto();
        await loginPage.login(users.performanceGlitch.username, users.performanceGlitch.password);
    });

    // BUG-04
    test('logging in as a different user shows an empty cart', { tag: '@known-bug' }, async ({ inventoryPage, headerMenu, loginPage }) => {
        await inventoryPage.addToCart('Sauce Labs Bike Light');
        await expect(inventoryPage.cartBadge).toHaveText('1');
        await headerMenu.logout();
        await loginPage.login(users.standard.username, users.standard.password);
        await expect(inventoryPage.productsTitle).toBeVisible();

        // Called here, not at the top, so a failure in the steps above is still reported as a real failure
        test.fail(true, "Known bug: the previous user's item is in the cart");
        await expect(inventoryPage.cartBadge).toBeHidden();
    });
});
```

### Assumptions

- L5 skips "Reset app state". Playwright gives each test a fresh browser context, so the cart already starts empty. Your L5 note doesn't mention the reset either.
- L5 treats "empty cart" as "no cart badge", as your existing remove-item test does.
- L5 calls test.fail just before the last check. At the top of the test, it would also hide unrelated failures, such as a broken login.
- L3 is the first entry in L6's loop, because the two differ only by page.
- L4 uses the Backpack, as the case doesn't name an item. It asserts today's confirmed behaviour, so it may need to change depending on your answer to Q3.
- Test names are in lower case, following rule 11. The names in cart.spec.ts start with a capital.

### Elements not in the HTML you gave me

- Empty cart link (L7): your HTML only shows the label with one item ("Cart, 1 items"). L7 opens an empty cart with your existing openCart(), so it relies on that label still starting with "Cart".
- Menu close button: I left this out because no test needs it. You'd need its HTML if you later add a reset step, as the menu may stay open after a reset and cover the page.

## My review

**Result of running it:** all 11 tests passed on Chromium, Firefox and WebKit first time, with the L5 known-bug test reported as an expected failure. No changes were needed. I then broke four tests on purpose (logging out from the products page, logging back in as the same user, the back button, and the different-user test). All four failed on every browser, and the untouched tests still passed.

**The 13 rules**

- It followed all 13. It created the menu as a separate component class (`pages/HeaderMenu.ts`) instead of adding it to an existing page, and added a `headerMenu` fixture for it
- It reused my existing methods (`loginPage.login`, `inventoryPage.addToCart`, `openCart`, `getCartItem`) instead of writing its own

**`test.fail()` placement: something it did better than my own code**

- It put `test.fail()` just before the final bug check, not at the top, with the reason: "Called here, not at the top, so a failure in the steps above is still reported as a real failure"
- `test.fail()` only takes effect when that line runs. At the top, any failure counts as expected, so a broken login would show green. Placed just before the bug check, an earlier failure is a real failure, and only the known bug counts as expected
- It also checked the setup worked first (the cart badge shows 1) before relying on it
- My break check proved it: when I broke an early step in the L5 test, it went red instead of being hidden as the expected failure
- I've adopted this in my own four known-bug tests (BUG-01, 02, 03), with a short comment pointing to the bug report, and a setup check before `test.fail()` where needed

**"Reset app state" in L5**

- It left the reset step out, and explained why: each Playwright test starts in a fresh browser context, so the cart is already empty. That was the right call. It reasoned about the step instead of copying it

**Coverage**

- Every case from L1 to L7 is there. L3 was merged into L6's loop of pages, which is sensible, because they only differ by page
- It handled the detail I gave it about L6: the product page's error shows the path without `?id=4` (it used a separate `pathInError` for each page)

**Assumptions and guessing**

- It didn't guess any locators. Everything it couldn't see in the HTML was listed under "Elements not in the HTML you gave me" (the empty-cart label, the menu's close button)
- Each assumption was clearly labelled. I checked the empty-cart one: L7 passes, because my `cartButton` locator matches any name starting with "Cart"
- It didn't claim the tests pass. It said it couldn't run them against the site

**What it pointed out about my code**

- My `cart.spec.ts` test names start with a capital letter, which breaks my own rule 11. It was right, and I have now applied this consistency everywhere
- Its `fixtures/pages.ts` kept my missing semicolons on three type lines. It copies the style of the code it's given, including any mistakes in it

**Smaller points**

- It couldn't see my checkout page objects (I didn't attach them), so it made stand-ins just to type-check. Lesson: attach every file that a changed file imports
- The logging-out tests check three login form elements where one would do. Harmless, but slightly more than needed

## Round 1 compared with round 2

| | Round 1 (weak prompt) | Round 2 (strong prompt) |
|---|---|---|
| First run | 0 of 7 passed (one guessed locator broke them all) | 11 of 11 passed |
| Locators | Guessed from typical HTML; one wrong (`link` instead of `button`) | Taken from the real HTML; missing elements flagged, not guessed |
| Fits my project | No: its own helpers, URL constant, hard-coded password, `expect` in helpers | Yes: page objects, fixtures, `data/users.ts`, a new component and fixture |
| Coverage of my cases | Missed L4 and L5 (including the bug) | All of L1–L7 |
| Known bug | Not covered | Covered, with a better `test.fail()` placement than mine |
| Honesty | Said it couldn't run the tests | Listed every assumption and didn't claim a pass |
| Work needed | A major rewrite | None to its code |

**What made the biggest difference**

1. **The real HTML.** Round 1's only failure was a guessed locator; round 2 had nothing to guess
2. **My own code.** Without it, round 1 wrote its own framework; with it, round 2 matched my style and reused my methods
3. **The exact test cases.** Round 1 chose its own cases and missed the bug; round 2 covered my list, including the details (the `?id=4` path)
4. **Numbered rules.** Easy to check each one in review
5. **"Say so rather than guess."** It listed what it couldn't see instead of inventing it

**Conclusion:** the same model went from "good ideas, unusable code" to "ready to use" just by being given the right context. Reviewing was still essential: running and break-checking is what proved it works, and the review also taught me a better pattern for my own tests.
