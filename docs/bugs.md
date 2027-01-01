# Bugs found

Bugs found in [Sauce Demo](https://www.saucedemo.com) while exploring and automating. Where a bug has an automated test, the test is kept and marked with `test.fail()` and the `@known-bug` tag, so it stays in the suite and will flag when the bug is fixed.

In these tests, `test.fail()` is placed just before the check for the bug, not at the top of the test. `test.fail()` only takes effect when that line runs, so if an earlier step fails (e.g. login breaks), it's reported as a real failure instead of being hidden as the expected one. A check just before it (e.g. "the overview page loaded") proves the setup worked.

| ID | Title | Severity (my assessment) | Automated |
|---|---|---|---|
| BUG-01 | `problem_user` sees placeholder images instead of product photos | Medium | Yes: `debug-challenge.spec.ts` |
| BUG-02 | Checkout item total isn't rounded for some baskets | Low | Yes: `checkout.spec.ts` |
| BUG-03 | Checkout form accepts a first name or postal code made only of spaces | Medium | Yes: `checkout.spec.ts` |
| BUG-04 | One user's cart appears for a different user | High | Yes: `logout.spec.ts` |
| BUG-05 | `problem_user` opens the wrong product's detail page | High | Not yet |

---

## BUG-01: `problem_user` sees placeholder images instead of product photos

- **Severity:** Medium. Customers can't see what they're buying
- **Steps:** 1. Go to saucedemo.com 2. Log in as `problem_user` / `secret_sauce` 3. View the Products page
- **Expected:** each product shows its own photo (e.g. a backpack for "Sauce Labs Backpack")
- **Actual:** every product shows the same placeholder image (`sl-404`)
- **Evidence:** failure screenshot from the test report; the same test passes for `standard_user`
- **Automated test:** `5. problem user sees the real backpack image` in `tests/debug-challenge.spec.ts`

## BUG-02: Checkout item total isn't rounded for some baskets

- **Severity:** Low. A display error: the tax and total are still correct
- **Steps:** 1. Log in as `standard_user` 2. Add Sauce Labs Bike Light and Sauce Labs Fleece Jacket 3. Open the cart, check out, fill in the details, continue
- **Expected:** Item total: $59.98
- **Actual:** Item total: $59.980000000000004 (tax and total are rounded correctly)
- **Likely cause:** floating point addition (9.99 + 49.99) displayed without rounding to 2 decimal places
- **Evidence:** test failure: Expected "Item total: $59.98", Received "Item total: $59.980000000000004"
- **Automated test:** `item total is rounded to 2 decimal places` in `tests/checkout.spec.ts`

## BUG-03: Checkout form accepts a first name or postal code made only of spaces

- **Severity:** Medium. An order can go through with a blank name or postcode, so it couldn't be delivered
- **Steps:** 1. Log in as `standard_user` 2. Add Sauce Labs Bike Light 3. Open the cart, check out 4. Enter three spaces as the first name (with a valid last name and postal code), or three spaces as the postal code 5. Click Continue
- **Expected:** "Error: First Name is required" (or "Error: Postal Code is required")
- **Actual:** the form is accepted and moves on to the checkout overview
- **Likely cause:** validation only checks for an empty field, not one that's blank after removing spaces
- **Evidence:** test failure: the expected error message never appears
- **Automated tests:** `filling in the first name with only spaces is not accepted` and `filling in the postal code with only spaces is not accepted` in `tests/checkout.spec.ts`

## BUG-04: One user's cart appears for a different user

- **Severity:** High. A privacy problem: on a shared computer, the next person sees (and could check out) the previous person's items
- **Steps:** 1. Open the menu and click Reset App State, so the cart is empty 2. Log in as `performance_glitch_user` 3. Add Sauce Labs Bike Light 4. Open the menu and click Logout 5. Log in as `standard_user`
- **Expected:** `standard_user`'s cart is empty
- **Actual:** the Bike Light is in `standard_user`'s cart (the badge shows 1)
- **Likely cause:** the cart is saved in the browser, not against the user's account. This is also why the cart survives logging out (see Q3)
- **Evidence:** reproduced by hand; confirmed by the automated test
- **Automated test:** `logging in as a different user shows an empty cart` in `tests/logout.spec.ts`

## BUG-05: `problem_user` opens the wrong product's detail page

- **Severity:** High. A customer could end up adding or buying the wrong product
- **Steps:** 1. Log in as `problem_user` 2. On the Products page, click "Sauce Labs Bike Light"
- **Expected:** the Sauce Labs Bike Light detail page
- **Actual:** the Sauce Labs Bolt T-Shirt detail page opens instead
- **Notes:** happens when clicking the product name and the image link
- **Evidence:** reproduced by hand
- **Automated test:** not yet

---

## Observations

Not confirmed bugs, but worth recording.

- **O1: slow login for `performance_glitch_user`.** Logging in takes about 5 seconds, compared with under 1 second for `standard_user`. A performance issue, tested separately from whether login works
- **O2: typed text can be lost just after the checkout form appears.** In automated runs on WebKit under load, the first field was occasionally empty after being filled: the page seems to reset the form just after it appears. A real user on a slow device who starts typing straight away might lose their first few characters. Not reproduced by hand

## Questions for the product owner

- **Q1:** Names containing numbers (e.g. "Edwin2") are accepted. Should they be?
- **Q2:** The postal code isn't checked for format: "12345", "S11 1AA" and "ABC" are all accepted. Which countries do we ship to, and should the format be validated?
- **Q3:** The cart keeps its contents after logging out and back in. Should the cart belong to the user's account (kept across devices, not shared between users) or to the browser (as now)? Related to BUG-04
