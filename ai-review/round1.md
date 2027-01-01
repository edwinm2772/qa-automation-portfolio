# AI review: round 1 (weak prompt)

- **Model:** Claude Opus 5.6 (medium)
- **Chat:** new chat, with no project context
- **Area:** logging out

## Prompt

> Write Playwright tests in TypeScript for logging out of saucedemo.com.

## Response

I'll write the spec, then check that it compiles and try running it against the live site.

I've written seven logout tests in `logout.spec.ts`, but I haven't run them against the live site, because saucedemo.com is blocked from my workspace. They pass a strict type check and Playwright lists all seven. The selectors and the error message come from what I know of the site, so check those first if a test fails.

After logging out, the tests check that:

* The user lands on the login page with empty username and password fields.
* The `session-username` cookie is removed.
* Opening `/inventory.html` or `/cart.html` directly redirects to login and shows the "You can only access…" error (one test each).
* The browser back button doesn't bring the products back.
* Logging out also works from the cart page.
* The user can log in again.

To run them, put the file in your Playwright `tests` folder. If you don't have a project yet, `npm init playwright@latest` creates one. Then run:

```bash
npx playwright test logout.spec.ts
```

* Login: each test logs in through the page as `standard_user`, using the public demo password shown on the site's login page.
* Site address: the URL is set at the top of the file so it works without any config. If your project already sets `baseURL`, you can use that instead.

If a test fails, paste the output here and I'll fix it.

## Code

```ts
import { test, expect, type Page } from '@playwright/test';

const BASE_URL = 'https://www.saucedemo.com';

// Public demo credentials, listed on the saucedemo.com login page.
const USERNAME = 'standard_user';
const PASSWORD = 'secret_sauce';

async function login(page: Page) {
  await page.goto(`${BASE_URL}/`);
  await page.getByPlaceholder('Username').fill(USERNAME);
  await page.getByPlaceholder('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(`${BASE_URL}/inventory.html`);
}

async function logout(page: Page) {
  await page.getByRole('button', { name: 'Open Menu' }).click();
  await page.getByRole('link', { name: 'Logout' }).click();
}

async function expectLoginPage(page: Page) {
  await expect(page).toHaveURL(`${BASE_URL}/`);
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
}

test.describe('Logout', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('returns the user to an empty login form', async ({ page }) => {
    await logout(page);

    await expectLoginPage(page);
    await expect(page.getByPlaceholder('Username')).toHaveValue('');
    await expect(page.getByPlaceholder('Password')).toHaveValue('');
  });

  test('clears the session cookie', async ({ page, context }) => {
    const sessionCookies = async () =>
      (await context.cookies()).filter((c) => c.name === 'session-username');

    // Guards against a false pass if the cookie is ever renamed.
    expect(await sessionCookies()).toHaveLength(1);

    await logout(page);

    await expectLoginPage(page);
    await expect.poll(sessionCookies).toHaveLength(0);
  });

  for (const path of ['/inventory.html', '/cart.html']) {
    test(`blocks direct access to ${path} after logout`, async ({ page }) => {
      await logout(page);
      await expectLoginPage(page);

      await page.goto(`${BASE_URL}${path}`);

      await expectLoginPage(page);
      await expect(page.locator('[data-test="error"]')).toContainText(
        `You can only access '${path}' when you are logged in`,
      );
    });
  }

  test('does not reveal products via the browser back button', async ({ page }) => {
    await logout(page);
    await expectLoginPage(page);

    await page.goBack();

    await expectLoginPage(page);
    await expect(page.locator('[data-test="inventory-list"]')).toHaveCount(0);
  });

  test('works from a page other than the product list', async ({ page }) => {
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page).toHaveURL(`${BASE_URL}/cart.html`);

    await logout(page);

    await expectLoginPage(page);
  });

  test('allows the user to log in again', async ({ page }) => {
    await logout(page);
    await expectLoginPage(page);

    await login(page);

    await expect(page.locator('[data-test="inventory-list"]')).toBeVisible();
  });
});
```

## My review

**Result of running it:** all 7 tests failed at first, every one timing out on the same line in the shared `logout()` helper. The Logout element is an `<a>` with `role="button"`, so it's a **button**, not a link. The AI guessed `getByRole('link', { name: 'Logout' })` from typical HTML without seeing the real page. After changing it to `getByRole('button', { name: 'Logout' })`, all 7 passed. I then broke four of them on purpose (cookie, both direct-access tests, back button) and each one failed as it should.

**What it did well**

- Its checks can fail, which breaking four tests proved
- No fixed waits (`waitForTimeout`)
- Mostly robust locators: roles with accessible names, and test IDs
- A loop over paths (`for (const path of [...])`) for the direct-access cases, instead of a separate test for each page
- A guard check in the cookie test: it checks the cookie exists before logging out, so "the cookie is gone" can't pass just because there never was one
- Good test ideas, including three that weren't in my list

**What doesn't fit my project**

- Defines its own `login()` and `logout()` helpers instead of using my page objects and fixtures
- Hard-codes the URL in a `BASE_URL` constant instead of using `baseURL` from the config
- Hard-codes the username and password instead of using `data/users.ts`
- Puts `expect` checks inside helper functions; my rule is that checks stay in the tests
- Uses raw `[data-test=...]` locators inside the tests instead of through page objects
- Everything is in one file, whereas my suite separates tests, page objects and data

**Cases it had that my list didn't**

- **Blocking direct access to the cart page after logging out** (I only had the products page). Worth keeping, and extending to every page that needs a login: it's a security check, and with the loop each extra page only costs one line
- **Logging out from a page other than the products page** (the cart). Worth keeping
- **Logging back in after logging out.** Worth keeping, but folded into L4, which already logs back in as the same user
- **The session cookie being cleared.** Not keeping. It tests how the logout is built, and not what the user experiences. If the developers renamed the cookie, it would fail even though logout still worked: a false alarm. The direct-access tests already prove logout works from the user's side

**Cases in my list that it missed**

- L4: the cart keeping its items after logging out and back in as the same user
- L5: the cart being empty for a different user, which is a real bug (BUG-04)

**How much to trust it**

- It said it couldn't run the tests, and that its selectors came "from what I know of the site". So it was unverified code, and one guessed locator broke all 7 tests
- Trust came from running the tests and breaking them on purpose, not from the code looking right

**Conclusion**

Good test ideas and mostly sound test logic, but it needed checking against the real page, and it was mostly incompatible with my suite: it would need a major rewrite to use my page objects, fixtures, data and conventions. Without context, AI is useful for suggesting cases and structure, not for code that drops straight into an existing framework.
