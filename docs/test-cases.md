# Test cases

Test cases for [Sauce Demo](https://www.saucedemo.com), written before automating. Each case has an expected result and a status:

- **Confirmed:** checked by hand, behaves as expected
- **Bug:** behaves wrongly. See [bugs.md](bugs.md)
- **Question:** the right behaviour isn't documented, so it needs a decision from the product owner. See [bugs.md](bugs.md#questions-for-the-product-owner)
- **Assumption:** worked out from observed behaviour, not from a written requirement

Test data: users from `data/users.ts` (password `secret_sauce`), checkout details from `data/checkout.ts` (Edwin / Mears / S11 1AA).

---

## Login

Automated in `tests/login.spec.ts`.

| # | Steps | Expected | Status |
|---|---|---|---|
| LG1 | Log in as `standard_user` | Products page (`/inventory.html`) with the "Products" title | Confirmed |
| LG2 | Log in as `locked_out_user` | Error containing "locked out"; stays on the login page | Confirmed |
| LG3 | Log in as `standard_user` with a wrong password | Error containing "do not match"; stays on the login page | Confirmed |
| LG4 | Leave the username empty, enter the password, log in | "Username is required"; stays on the login page | Confirmed |
| LG5 | Enter the username, leave the password empty, log in | "Password is required"; stays on the login page | Confirmed |
| LG6 | Trigger an error, then click the error's close button | The error disappears | Confirmed |

## Cart

Automated in `tests/cart.spec.ts`.

| # | Steps | Expected | Status |
|---|---|---|---|
| C1 | Add the Sauce Labs Backpack | Its button changes to "Remove"; the cart badge shows 1 | Confirmed |
| C2 | Add the Backpack and the Bike Light | The cart badge shows 2 | Confirmed |
| C3 | Add the Backpack, open the cart | The cart page lists the Backpack | Confirmed |
| C4 | Add the Backpack, open the cart, remove it | The Backpack is no longer listed; the cart badge disappears | Confirmed |

## Sorting

Automated in `tests/cart.spec.ts`.

| # | Steps | Expected | Status |
|---|---|---|---|
| S1 | Sort by "Price (low to high)" | Prices are in ascending order | Confirmed |
| S2 | Sort by "Price (high to low)" | Prices are in descending order | Confirmed |

## Checkout journey (end to end)

The most common successful path. Automated as `user can buy 2 items` in `tests/checkout.spec.ts`, with one `test.step` per screen.

| # | Screen | Steps | Expected | Status |
|---|---|---|---|---|
| J1 | Login | Log in as `standard_user` | Products page with the "Products" title | Confirmed |
| J2 | Products | Add the Sauce Labs Backpack and the Sauce Labs Bike Light | The cart badge shows 2 | Confirmed |
| J3 | Products | Open the cart | Cart page; both items are listed | Confirmed |
| J4 | Cart | Click Checkout | "Checkout: Your Information" page | Confirmed |
| J5 | Your Information | Enter Edwin / Mears / S11 1AA, click Continue | "Checkout: Overview" page | Confirmed |
| J6 | Overview | Check the items and prices | Both items listed; "Item total: $39.98", "Tax: $3.20", "Total: $43.18" | Confirmed (tax rate is an **assumption**: 8%, rounded to the nearest penny, worked out from the values shown) |
| J7 | Overview | Click Finish | "Checkout: Complete!" page with "Thank you for your order!"; the cart badge is not shown | Confirmed |
| J8 | Complete | Click Back Home | Products page | Confirmed |

## Checkout information form (equivalence partitioning and boundary values)

One field changes at a time from the valid baseline (Edwin / Mears / S11 1AA), so a failure points at one field. Automated in `tests/checkout.spec.ts` as data-driven tests.

**Finding:** the form only checks whether each field is empty. Anything else is accepted, and when several fields are empty it reports the first one.

| # | First name | Last name | Postal code | What it tests | Expected | Actual | Status |
|---|---|---|---|---|---|---|---|
| F1 | Edwin | Mears | S11 1AA | Valid baseline | Goes to the overview | Goes to the overview | Confirmed |
| F2 | *(empty)* | Mears | S11 1AA | First name missing | Error: First Name is required | As expected | Confirmed |
| F3 | Edwin | *(empty)* | S11 1AA | Last name missing | Error: Last Name is required | As expected | Confirmed |
| F4 | Edwin | Mears | *(empty)* | Postal code missing | Error: Postal Code is required | As expected | Confirmed |
| F5 | *(empty)* | *(empty)* | *(empty)* | All fields missing | The first missing field's error | Error: First Name is required | Confirmed |
| F6 | *(empty)* | *(empty)* | S11 1AA | Two fields missing | The first missing field's error | Error: First Name is required | Confirmed |
| F7 | A | Mears | S11 1AA | Shortest first name (1 character) | Accepted | Accepted | Confirmed |
| F8 | Edwin | Mears | 1 | Shortest postal code (1 character) | Accepted | Accepted | Confirmed |
| F9 | *(3 spaces)* | Mears | S11 1AA | First name of only spaces | Rejected: Error: First Name is required | Accepted | **Bug** (BUG-03) |
| F10 | Edwin | Mears | *(3 spaces)* | Postal code of only spaces | Rejected: Error: Postal Code is required | Accepted | **Bug** (BUG-03) |
| F11 | *(space)*Edwin*(space)* | Mears | S11 1AA | Spaces around real text | Accepted | Accepted | Confirmed |
| F12 | *(200 × "A")* | Mears | S11 1AA | Very long input | Accepted; the page doesn't break | Accepted | Confirmed |
| F13 | Edwin | O'Byrne | S11 1AA | Apostrophe in a name | Accepted | Accepted | Confirmed |
| F14 | Edwin | Mary-Anne | S11 1AA | Hyphen in a name | Accepted | Accepted | Confirmed |
| F15 | Zoë | Mears | S11 1AA | Accent in a name | Accepted | Accepted | Confirmed |
| F16 | Edwin | Mary Anne | S11 1AA | Space inside a name | Accepted | Accepted | Confirmed |
| F17 | Edwin2 | Mears | S11 1AA | Number in a name | Not documented | Accepted | **Question** (Q1) |
| F18 | Edwin | Mears | 12345 | US zip code format | Not documented | Accepted | **Question** (Q2) |
| F19 | Edwin | Mears | ABC | Letters-only postal code | Not documented | Accepted | **Question** (Q2) |

## Logging out

Not automated yet (Day 12). Cases L6 and L7 came from reviewing AI-written tests (see `ai-review/round1.md`).

| # | Steps | Expected | Status |
|---|---|---|---|
| L1 | Log in, open the menu, click Logout | The login page, with the login form visible | Confirmed |
| L2 | Log out, then press the browser's Back button | Not the products page: error "Epic sadface: You can only access '/inventory.html' when you are logged in." | Confirmed |
| L3 | Log out, then go to `/inventory.html` directly | Sent back to the login page with the same error | Confirmed |
| L4 | Add an item, log out, log back in as the **same** user | Logging in works again (the products page loads), and the cart still has the item | Confirmed. **Question** (Q3): should the cart belong to the account or the browser? |
| L5 | Reset app state, log in as one user, add an item, log out, log in as a **different** user | The cart is empty | **Bug** (BUG-04): the previous user's item is in the cart |
| L6 | Log out, then go directly to each page that needs a login: `/cart.html`, `/checkout-step-one.html`, `/checkout-step-two.html`, `/checkout-complete.html`, `/inventory-item.html?id=4` | Sent back to the login page with "Epic sadface: You can only access '{page}' when you are logged in." (with that page's path) | Confirmed for all five. The product page's error shows `/inventory-item.html` **without** the `?id=4` |
| L7 | Go to the cart page, then open the menu and click Logout | The login page, with the login form visible | Confirmed |

Decided not to test: whether the session cookie is cleared on logout. That checks *how* logout is built rather than what the user experiences, and would raise a false alarm if the cookie were renamed. L3 and L6 already prove logout works from the user's side.

## Product detail pages

Not automated yet (Day 12).

| # | Steps | Expected | Status |
|---|---|---|---|
| P1 | Click a product's **name** on the products page | The detail page shows the same name, description and price as its card | Confirmed |
| P2 | Click a product's **image** on the products page | Same as P1 | Confirmed |
| P3 | On a detail page, click Add to cart | The cart badge goes up; the button changes to "Remove" | Confirmed |
| P4 | Add an item on the products page, then open its detail page | The button shows "Remove" | Confirmed |
| P5 | On a detail page, click Remove | The cart badge goes down (or disappears); the button changes back to "Add to cart" | Confirmed |
| P6 | On a detail page, click Back to products | The products page shows; the cart is still correct | Confirmed |
| P7 | As `problem_user`, click "Sauce Labs Bike Light" | The Bike Light's detail page | **Bug** (BUG-05): the Bolt T-Shirt page opens instead |
