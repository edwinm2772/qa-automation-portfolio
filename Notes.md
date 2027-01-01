# Day 1

## Config file (`playwright.config.ts`)

- The config file controls where the tests live, how they run and the report afterwards. Changing anything in it changes it for every test.
- `projects` = browsers, so at the moment 2 tests × 3 browsers = 6 runs.
- On my PC I want quick, honest feedback while writing tests. On CI I want a dependable check that protects everyone's code: retries with traces for flaky failures, a single worker for stability, and `forbidOnly` so nothing gets skipped by accident.
- Locally I can run a single test if I want. With the default CI setup, every push runs all of them, one after another.
- A test that fails and then passes on a retry is marked as flaky, which is something I'd need to investigate.

**Useful extra commands**

- `npx playwright test --project=chromium` runs in Chromium only, rather than all three browsers
- `npx playwright test --headed` opens a real browser window so I can watch the tests run

## Workflow file (`.github/workflows/playwright.yml`)

- Runs on every push and pull request to `main`.
- Each run uses a fresh Linux machine, so it has to install all the packages and dependencies first.
- The report is uploaded whether the tests pass or fail.

---

## Git basics

**Pushing changes**

- `git status` shows what has changed
- `git add <file>` stages the file, so it's in the next commit
- `git commit` saves a snapshot, with a message describing the change
- `git push` uploads the commits to GitHub

**Useful flags for `git commit`**

- `-m "..."` adds the commit message
- `-a` stages all modified files Git already tracks (doesn't include new files)
- `-am "..."` is `-a` and `-m` together
- `--amend` changes the last commit, e.g. to fix a typo. Only use it before pushing
- `-v` shows the full list of changes while you write the message

Example:

```
git commit -m "Update Day 1 notes"
```


# Day 2

- Went through these sections of JavaScript basics:
  - Code structure
  - Variables
  - Data types
  - Basic operators, maths
  - Comparisons
  - Conditional branching: if, '?'
  - Logical operators
  - Loops: while and for
  - Functions
  - Function expressions
  - Arrow functions, the basics
  - Objects
  - Object references and copying
  - Optional chaining '?.'
  - Arrays
  - Array methods
- Completed the exercises on each page as I went along
- Wrote 5 practice functions with PASS/FAIL checks: adding up a basket total, applying a percentage discount, checking password strength by length, checking for a locked-out user, and searching an array for a specific user

## Key things learnt

**Key things I learnt**

- `for...of` gives values (use for arrays), `for...in` gives keys (use for objects)
- Use `===` not `==`, and `&&` not `&`
- `obj.name` when I know the property name, `obj[key]` when it's in a variable
- `.length` is a property, not a function (no brackets)
- `toFixed()` returns a string, so wrap it in `Number()` if I need a number
- A function with no `return` gives `undefined`
- `find()` returns the first matching item, or `undefined`
- JavaScript can't add 0.1 + 0.2 exactly (floating point), which matters for prices



# Day 3

- Went through promises and async/await, import/export, and TypeScript types: strings, numbers, arrays, object types, interfaces and union types
- Practised `async`/`await` by fetching real data from the Restful Booker API
- Moved my Day 2 functions into a module, imported them into another file and ran 23 PASS/FAIL checks against them
- Rewrote my 5 functions in TypeScript, adding types to the data and every function, for example:

  ```ts
  interface User {
    username: string;
    password: string;
  }

  function findUser(users: User[], username: string): User | undefined {
    for (const user of users) {
      if (user.username === username) {
        return user;
      }
    }
  }
  ```

- Annotated the Day 1 Playwright test so I understand every line

**How the Playwright example test works**

- `test('name', async ({ page }) => { ... })`: the name shows in the report, and the function is the test itself
- `{ page }` uses destructuring to take a fresh, isolated browser tab that Playwright provides for each test
- `getByRole('link', { name: 'Get started' })` finds elements the way a screen reader does, by role and accessible name
- `expect` checks keep retrying for up to 5 seconds, so I don't need to add waits myself
- A good test checks the result of an action, not just that the action happened (e.g. after clicking, check the new heading is visible)

**Five things to remember**

- **Every async call needs `await`, including my own functions.** Without it I get a promise instead of the result (`Promise { <pending> }`, or `response.json is not a function`). In Playwright, every page action and every `expect` on the page needs `await`, or a test can pass without really checking anything.
- **Check the response before reading the body, and don't rely on shared data.** `response.ok` is true for a 200-range status. `.json()` reads the body, and can only be used once. Other people change the shared API's data between runs (booking 2 changed from Mark to Mary in 20 minutes), so tests should create their own data.
- **Modules keep files separate, and importing a file runs it.** A file with `import`/`export` gets its own scope, which fixed a "duplicate function implementation" error. Module files should only define and export things. A leftover `console.log` will run every time the file is imported.
- **Define the shape of my data once, then use it everywhere.** Define an interface once, then label the data (`const users: User[]`) and function parameters with it. Labelling the data makes TypeScript flag mistakes on the exact line where they are.
- **The return type must cover every way the function can end.** If a function might find nothing, its return type needs to include `undefined` (`User | undefined`), and TypeScript then makes callers handle that case. When a function can only return a fixed set of values, use a union like `"weak" | "medium" | "strong"` instead of `string`, so typos get caught.



# Day 4

- Recorded a login with codegen, then rewrote it by hand in `tests/login.spec.ts`
- Completed an extra 3-level locator practice: basic locators, narrowing down among identical elements, and the cart, checkout and menu

**Choosing locators**

- Priority order: `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText` → `getByAltText` → `getByTestId`
- Avoid CSS classes, long CSS selectors, layout-based selectors (`:near`) and position (`.nth()`, `.first()`) unless position is what I'm testing
- Codegen and "Pick locator" are useful for finding locators, but review what they suggest and remove noise (e.g. a `.click()` before `.fill()` isn't needed)

**Roles and accessible names**

- Check the DevTools **Accessibility** tab: Role + Name are exactly what `getByRole` needs
- The accessible name is NOT the HTML `name` attribute. It comes from `aria-label`, a `<label>`, the element's text, or an input's `value`
- Password fields have no role, so use `getByLabel` or `getByPlaceholder`
- `<span>` and `<div>` have no meaningful role: use `getByText` if the text is distinctive, otherwise a test ID

**Narrowing down**

- A strict mode violation means the locator matched more than one element. The error lists them all, so read it
- Narrow down by where an element **belongs**, not where it sits: `.filter({ hasText: '...' })` on the container, then chain into it
- `exact: true` stops text or names matching longer strings that contain them

**Locators and checks**

- Creating a locator doesn't search the page (no `await`), so store it in a `const` and reuse it
- Pattern: `await expect( WHICH element ).matcher( expected )`. The whole locator chain goes inside the brackets
- `expect(...)` with no matcher checks nothing and always passes
- Matchers used: `toBeVisible`, `toHaveText`, `toHaveCount`, `toHaveURL`, `toHaveAccessibleName`
- General locator, specific check: locators identify **which** element; checks verify **what state** it's in (e.g. find the cart with `/Cart/`, then check the name is exactly "Cart, 1 items")

**Checking a click worked**

- Check I'm **somewhere new** (URL, or something only on that page) AND it's **the right thing** (correct product or page content)
- Text alone isn't enough if it also existed on the previous page
- `toHaveURL('...')` = exact match; `toHaveURL(/part/)` = contains. In regex, `.` and `?` are special characters
- `toHaveTitle` checks the browser tab text, not the heading on the page
 
**Good testing habits**

- Make sure a test can fail: change the expected value and watch it fail
- Test the behaviour, not the data (e.g. check prices are in ascending order, not that the first is $7.99)
- Reading errors: a timeout means "couldn't find it"; a strict mode violation means "found more than one"; a confusing error usually means a mistake on the line before

**Accessibility issues found on Sauce Demo**

- The "Products" page title is a `<span>`, not a heading
- Product images and titles are links marked up as buttons, with duplicate accessible names
- The cart navigates like a link but is marked up as a button
- The cart's name says "1 items" instead of "1 item"




# Day 5

- Wrote login failure tests: locked-out user, wrong password, empty username, empty password, and dismissing the error
- Experimented with retrying vs one-off checks, a slow user, and soft assertions

**Checking errors properly**

- Locate the error **element** (its test ID), then check its text, instead of using `getByText` with the whole message as the locator. If the wrong error appears, the failure then says exactly what was shown instead of just timing out
- `toContainText('locked out')` checks the key phrase and survives wording changes; `toHaveText` checks the exact wording, for when the exact text is a requirement
- When checking that **nothing happened** (e.g. the login failed), first check the evidence that the attempt finished (the error is visible), THEN check the unchanged state (URL, Login button). Otherwise the "unchanged" check can pass in the moment before a navigation starts
- `toHaveURL('...')` with a string = the whole URL must match exactly; `toHaveURL(/.../)` with a regex = contains
- `toBeHidden()` is the same as `not.toBeVisible()` but reads better; it passes whether the element is hidden or removed

**Writing clear tests**

- Make test data explain itself: `'wrong_password'` rather than `'secret_sauce123123123'`
- Name tests after the expected behaviour, e.g. `'locked out user sees an error and stays on the login page'`
- Apostrophes in strings: use double quotes (`"doesn't"`), escape it (`'doesn\'t'`), use backticks, or reword
- One behaviour per test: the dismiss test only needs to check the error disappears. Other tests already cover staying on the login page

**Waiting and timing**

- `await expect(locator).toBeVisible()` **retries** for up to 5 seconds; `expect(await locator.isVisible()).toBe(true)` takes **one snapshot** and doesn't wait, which makes it flaky on slow pages. Always use the first form
- Actions wait too: before clicking, Playwright checks the element is visible, stable, not covered and enabled
- Where the waiting happens depends on the page: with `performance_glitch_user` the click took 5.1s, so the checks after it passed instantly
- `expect` gives up after 5 seconds, but actions are only limited by the 30-second test timeout. For a known-slow check: `{ timeout: 10000 }`
- The HTML report shows how long each step took, which is how to find slow steps (and performance bugs)

**Soft assertions**

- `expect.soft(...)` records a failure and **carries on**; the test still fails, and the report lists every failure from that run
- Use them for independent checks (e.g. "is everything on this page?"). Use a normal (hard) `expect` first for anything the rest of the test depends on, like the login working
- Each failing check waits the full timeout, so lots of soft failures make a run slow
- Custom messages make failures readable: `expect.soft(locator, 'menu button should be visible')`

**Keeping CI green**

- Remove or fix deliberate failures before pushing, or mark a demonstration test with `test.fail()` so it only passes if it fails

**Accessibility findings**

- Positive: the error's close button has a clear accessible name ("Dismiss error")
- Performance: `performance_glitch_user` takes about 5 seconds to log in

**Commands**

- `npx playwright test`: everything, all browsers
- `npx playwright test tests/login.spec.ts --project=chromium --headed`: one file, one browser, visible
- `npx playwright test -g "locked out"`: tests whose name matches
- `npx playwright test --ui`: UI mode
- `npx playwright show-report`: open the last report




# Day 6

- Learned the debugging tools: trace viewer, `--debug`, VS Code breakpoints, failure screenshots and video
- Worked through a 6-test debugging challenge, deciding for each one whether it was a test bug, an app bug, or a timing problem

- **Never trust a test you haven't seen fail.**
- For every check, ask: *"If the feature broke, would this line go red?"*

**Debugging challenge findings**

| Test | What went wrong | Tool that helped | Type | Fix |
| --- | --- | --- | --- | --- |
| 1 | Button name was `'Log in'`, but the real name is "Login", so it timed out | Call log ("waiting for…") + video showed the button was there | Test bug | Use `'Login'` |
| 2 | 6 "Add to cart" buttons, so a strict mode violation (failed instantly) | Error listed all 6 matches | Test bug | Narrow to the backpack's card with `.filter()`, or use its test ID |
| 3 | Expected $29.90, received $29.99 | "Expected / Received" in the error | Test bug (the requirement says $29.99) | Correct the expected value |
| 4 | **Passed wrongly**: username typo meant login failed, and `/saucedemo/` matches every page | Step list showed `Fill "standard_usr"`; trace showed the login page | Two test bugs: wrong data hidden by a weak check | Fix the username; check `/inventory/` AND "Products" visible; confirm it fails with the typo |
| 5 | `problem_user` sees placeholder images (`sl-404`) instead of product photos | Received value + passes for `standard_user` + checked manually | App bug | Keep the test, mark it `test.fail()`, report the bug |
| 6 | 3-second test timeout, but the slow user takes ~5 seconds to log in | Error (3000ms) + step timings in the report | Test bug (wrong tool for "can log in"), plus a performance issue in the app | Remove `setTimeout`; report the slowness separately |

**How I tell a test bug from an app bug**

- **Check the requirement first.** "Expected X, received Y" only says they disagree, not which one is wrong
- If the element is clearly there and working but the test can't find it, it's the locator (test bug)
- If the same test passes for another user or environment and the problem shows up when I try it manually, it's an app bug
- **Only change a test when the test is wrong about the requirement, never just to make it pass.** Switching test 5 to `standard_user` would have hidden a real bug
- One test, one question: "Does it work?" and "Is it fast enough?" are separate tests

**What failure timings tell me**

- ~30 second timeout: couldn't find the element (wrong locator, or it never appeared)
- Instant failure: strict mode, the locator matched more than one element
- ~5 seconds, then "Expected / Received": found the element, but its value was wrong
- The 30-second test timeout covers the WHOLE test, so a slow page load leaves less time for the later steps

**Why wrongly passing tests are the most dangerous**

- A failing test gets investigated; a wrongly passing test gets trusted, sometimes for months
- Things that make tests always pass: `expect()` with no matcher, checks that match every page (`/saucedemo/`), regexes that don't mean what I think, missing `await`
- After a test passes, break it on purpose (change the expected value, use bad data, or remove the action) and confirm it goes red

**Debugging tools**

- `npx playwright test --trace on`, then `npx playwright show-report` and open the trace: before/after snapshots, network, console and errors for every step
- Traces aren't recorded locally by default (`trace: 'on-first-retry'` and there are no local retries), so add `--trace on`
- In the config `use: { }`: `screenshot: 'only-on-failure'` and `video: 'retain-on-failure'` attach evidence to failed tests (scroll below Test Steps in the report)
- `npx playwright test tests/file.spec.ts:10 --project=chromium --debug` steps through one test in the Inspector
- `await page.pause();` stops the test at that point in debug mode
- VS Code: click next to a line number to set a breakpoint, then right-click the test and choose debug

**Bug report: problem_user product images**

- **Title:** problem_user sees placeholder images instead of product photos on the Products page
- **Steps:** 1. Go to saucedemo.com 2. Log in as `problem_user` / `secret_sauce` 3. View the Products page
- **Expected:** each product shows its own photo (e.g. a backpack for "Sauce Labs Backpack")
- **Actual:** every product shows the same placeholder image (`/assets/sl-404-...jpg`)
- **Evidence:** failure screenshot from the test report; the same test passes for `standard_user`



# Day 8

- Learned the Page Object Model and built three page objects in `pages/`: `LoginPage`, `InventoryPage` and `CartPage`
- Rewrote the six login tests to use them, and wrote `cart.spec.ts`: badge shows 1, badge shows 2, the cart lists the backpack, removing it empties the cart
- Fixed a flaky test that failed in CI

**Page objects**

- One class per page. It holds that page's locators (written once) and its actions (methods named after what a user does, e.g. `login()`, `addToCart()`)
- If a locator changes, it's fixed in one place: a wrong button name in `LoginPage` turns all six login tests red
- Page objects do the actions; `expect` stays in the tests. The test decides what's correct, so the same action can be reused by tests that expect different things, and failures point at the line stating the requirement
- To let a test check something, expose it as a property (`cartBadge`) or a method that returns a Locator (`getItemCard(name)`)
- Only add elements the tests actually use. Repeated elements (6 product cards, 6 "Add to cart" buttons) get a method that takes the product name, not a property each
- Anything that depends on a parameter goes in a method, not the constructor. A constructor locator for "Add to cart" would match all six buttons (strict mode)
- A test can use several page objects, all given the same `page`. `page` means one browser tab, not one page of the site

**Why locators in the constructor don't fail before the page loads**

- Locators are lazy: creating one only describes how to find the element. Playwright doesn't search the page until an action or `expect` uses it

**TypeScript classes**

- `export class LoginPage { }`: `export` lets test files import it. Class names start with a capital letter
- The declarations (`readonly loginButton: Locator;`) list the properties and their types; the constructor fills them in (`this.loginButton = ...`)
- Like Python: `constructor` = `__init__`, `this` = `self`
- "Property has no initializer" = declared but not set in the constructor
- `readonly` = can't be changed after the constructor sets it
- `this.page = page` stores the page so methods like `goto()` can use it later
- Only make a function `async` if it uses `await` (it talks to the browser: goto, click, fill). `getItemCard()` just builds a locator, so it isn't async. An async function returns a Promise, not a Locator
- Types are lower case: `string`, `number`, `boolean`. `String` is a different (wrapper) type, and `hasText` rejects it
- Use `const` unless the variable gets reassigned, then `let`
- `''` is an empty string (a value). Leaving an argument out gives `undefined`. `''` and `""` are identical
- Joining text: `'Remove ' + name` or `` `Remove ${name}` `` (backticks)

**Locators**

- `name` in `getByRole` is the accessible name (a button's visible text), not the HTML `name` attribute (`remove-sauce-labs-fleece-jacket`)
- Name matching ignores capitals and matches part of the name by default
- A regex matches part of the name: `/^cart/` means "starts with cart", useful when the name changes ("cart, empty", "cart, 1")
- `.filter({ hasText })` matches text anywhere in the card, including the description, so use full product names
- To pick one of several identical buttons, search inside the right card first

**Debugging**

- `toBeVisible can be only used with Locator object, was called with undefined` = the property didn't exist when the test ran. The cause was an unsaved `CartPage.ts`: Playwright runs what's saved on disk, not what's on screen
- The cart badge disappears when the cart is empty; it doesn't become empty text. Check it with `toBeHidden()`. The cart icon is always there; the badge only exists when there are items
- Tests 3 and 4 failed together, but only test 3 used the title. Comparing what failing tests have in common points to the shared step

**Flaky test in CI**

- `retrying` (`performance_glitch_user`, about 5s to log in) failed in CI on all 3 tries: `element(s) not found` after 5000ms
- A test that passed before isn't necessarily reliable. Timings close to the limit make it flaky, and CI machines are slower and less consistent than my PC
- Fix: `{ timeout: 15000 }` on the slow check. Rule: about 2–3 times the normal time, never above the 30-second test timeout (that covers the whole test, so 50000 could never be reached)
- Finding failures: Actions tab → failed run → test job → "Run Playwright tests" step. `[browser]` in brackets shows which browser. Download the playwright-report artifact for screenshots and traces

**Good habits**

- Commit after each working step, so there's always a working version to go back to
- After a test passes, break it on purpose and check it goes red

**Commands and shortcuts**

- `npx playwright test tests/cart.spec.ts --project=chromium`: one file, one browser
- `npx playwright test tests/cart.spec.ts -g "backpack"`: tests whose name contains "backpack"
- `npx playwright test tests/cart.spec.ts:6`: the test starting on line 6
- Shift+Alt+F: format the file
- Shift+Alt+A: block comment `/* */`; Ctrl+/: line comment `//`



# Day 9

- Learned `test.describe`, `beforeEach`, custom fixtures and keeping test data in one place
- Set `baseURL`, moved the users into `data/users.ts`, built `fixtures/pages.ts`, and rewrote `login.spec.ts` and `cart.spec.ts` to use them

**baseURL**

- `use: { baseURL: 'https://www.saucedemo.com' }` in `playwright.config.ts`
- `page.goto('/')` and `toHaveURL('/inventory.html')` are worked out from it
- Switching environment (e.g. a test site vs the live site) means changing one line

**Test data**

- `data/users.ts` exports a `users` object; tests use `users.standard.username`
- Data that is the point of a test (`'wrong_password'`, `''`) stays in the test, so the test explains itself
- Quotes mean exact text: `'users.standard.username'` types those words. Without quotes, it's the variable's value (`standard_user`)
- Wrong data can make tests pass wrongly: with the quoted usernames, 4 of the 6 login tests would still pass. The "wrong password" test would pass because the *username* was wrong
- Real passwords belong in environment variables or GitHub Secrets, not in code. It's fine here only because these are public demo logins

**describe and hooks**

- `test.describe('cart', () => { ... })` groups tests; the report shows `cart › test name`
- `beforeEach` runs before every test. At the top level of a file it applies to every test in the file; inside a describe, only to that group
- Shared setup goes in hooks; the inputs being tested stay in the test. In `login.spec.ts` the `beforeEach` only does `goto()`, because who logs in is the point of each test
- Only make a describe when several tests share setup or a topic, not one per test
- A `const` made inside `beforeEach` can't be seen by the test (different functions). Fixtures solve this

**beforeEach vs beforeAll**

- `beforeAll` runs once; `beforeEach` runs before every test
- Each test gets a fresh browser context, like a new private window with no cookies. A login in `beforeAll` wouldn't carry over to the tests, and Playwright won't even allow `page` in `beforeAll`
- This is test isolation: tests can't affect each other, and they can run in any order or in parallel
- `beforeAll` is for one-off setup that doesn't need a page, e.g. creating test data through an API
- To log in once, use saved login state: save the cookies once and load them into each test's fresh context

**Fixtures**

- `page` is a built-in fixture: Playwright creates it, gives it to the test, and cleans it up afterwards
- Custom fixtures live in `fixtures/pages.ts`, built with `base.extend<PageObjects>({ ... })`, one recipe per page object:
  `loginPage: async ({ page }, use) => { await use(new LoginPage(page)); }`
- `use()` hands the object to the test and waits until the test finishes. Code before it is setup, code after it is clean-up (like `yield` in pytest)
- Tests import `test` and `expect` from `'../fixtures/pages'` and ask for what they need: `async ({ page, loginPage, inventoryPage }) =>`
- Each function lists its own fixtures: asking for one in `beforeEach` doesn't give it to the test
- Only the fixtures a test asks for are created. `beforeEach` and the test share the same one, and every test gets fresh ones
- Result: no `new ...Page(page)` lines left in the tests

**Debugging**

- Error on `test.describe`: `fixtures/pages.ts` was empty on disk (not saved), so `test` didn't exist. Turned on File → Auto Save
- VS Code kept showing the old error after the fix: Ctrl+Shift+P → "TypeScript: Restart TS Server" (or "Developer: Reload Window")
- `inventoryPage.openCart` without `()` doesn't call the method, so the cart never opened
- Break check for fixtures: giving the `cartPage` recipe the wrong page object makes the cart tests fail

**Commands**

- `npx playwright test tests/login.spec.ts tests/cart.spec.ts --project=chromium`: run several files


# Day 10

- Wrote the full checkout journey (login → order confirmation) with `test.step`, plus three new page objects: `CheckoutInfoPage`, `CheckoutOverviewPage`, `CheckoutCompletePage`
- Tested the checkout form with equivalence partitioning and boundary values, as data-driven tests (16 tests)
- Wrote price sorting tests (low to high, high to low)
- Found two more bugs: the item total isn't rounded for some baskets, and spaces-only values are accepted in the form

**E2E journey tests**

- One test follows the most common successful path. Variations (removing an item, form errors) get their own focused tests
- Check you arrived at each screen with one checkpoint, but don't re-test what other tests already cover. If something breaks, the test fails fast at the right screen, instead of a 30-second timeout on the next action
- Several checks in one test are fine here: the journey is the behaviour being tested
- Plan first: one path, an expected result after every action, and exact values (the data typed in, the exact totals)
- **Why not make every test an E2E journey?** They're slow, and when one fails it tells you less about what broke. One broken step also blocks everything after it. So: a few E2E tests for the most important paths, and many small focused tests (the "test pyramid")

**test.step**

- `await test.step('log in', async () => { ... });` groups lines under a name. It doesn't change what runs
- Needs `await`, like any action. Without it the test can finish before the step runs
- The step can use the outer test's fixtures: a function inside another function can see its variables (unlike `beforeEach` and the test, which are separate functions side by side)
- The report shows each named step with its timing, and which step failed. The trace viewer groups actions by step too
- Use it for tests that cross several screens or run past about 10 lines. Write the step names first as a skeleton, then fill them in

**Page objects for checkout**

- One per screen: each screen has different elements, names don't clash (each can have its own `title`), and changes stay in one small file
- Parts on every page (the cart badge) can be reused: `inventoryPage.cartBadge` works on any screen, because a locator is just a description and all fixtures share the same tab. A shared `Header` component class would be the tidier long-term fix
- Fixture names vs class names: tests ask for `loginPage` (the fixture), and the recipe does `new LoginPage(page)` (the class)
- File name capitals: Windows ignores them, but GitHub's Linux CI doesn't. An import of `checkoutInfoPage` worked locally but failed in CI with "Cannot find module" for `CheckoutInfoPage.ts`. `git ls-files pages` shows the names Git has stored

**Checking prices**

- Use `toHaveText` with the full text, e.g. `toHaveText('Item total: $39.98')`. It needs an exact match (it only tidies up spaces)
- `toContainText('$59.98')` would wrongly pass on `$59.980000000000004`, because that text contains `$59.98`
- `exact: true` is for finding elements (`getByText`, `getByRole`). `toHaveText` is already exact. `toContainText` is the partial check
- Tax appears to be 8%, rounded to the nearest penny. This was worked out from the values on screen, so it's an assumption, not a documented rule
- For a fixed basket, hard-code the expected values. A test that calculates the answer with the same formula as the app can share the app's mistake
- Checks that don't depend on the tax rate: item total = the item prices added together; total = item total + tax
- Floating point: computers can't store most decimals exactly (`0.1 + 0.2` = `0.30000000000000004`). Round with `toFixed(2)` (gives a string) or work in pennies

**test.fail()**

- It counts **any** failure as the expected one, so it can hide a broken setup. Only trust a `test.fail()` test while the journey (which uses the same screens) passes
- Before trusting one, remove `test.fail()`, run it, and read the failure to confirm it fails because of the bug
- My spaces-only tests were first missing the Continue click: no error ever appeared, so they failed for the wrong reason, and `test.fail()` showed them green
- A normal `expect` stops the test at the first failure, so lines after it don't run (`expect.soft` carries on). A known-bug test should check only that bug
- Note format: `'Known bug: <what the app actually does>'`. At work, add the ticket number. GitHub Issues could do the same here

**Equivalence partitioning and boundary values**

- Equivalence partitioning: split inputs into groups the app should treat the same way, then test one value from each group
- Boundary values: test on and either side of the edges where behaviour changes (empty vs 1 character, spaces only, very long input)
- Change one field at a time from a valid baseline (Edwin / Mears / S1 1AA), so a failure points at one field
- Include real names that aren't plain letters: O'Brien, Smith-Jones, Zoë, Mary Ann. Forms that reject these are a classic real-world bug
- Separate what the app **does** from what I think it **should** do. "Numbers not allowed" was my opinion, not a documented rule
- Sort the results into three groups:
  - **Confirmed:** these become tests
  - **Finding:** a likely bug. Write a `test.fail()` test and a bug report
  - **Question:** the right behaviour isn't clear. Ask the product owner
- What I found: the form only checks whether each field is empty, and when several are empty it shows the First Name error first

**Data-driven (parameterised) tests**

- An array of cases, with a `for...of` loop **around** `test(...)`, makes one separate test per case. Each passes or fails on its own, and adding a case is one line
- The loop goes outside the test, not inside it. Inside, it would be one test that stops at the first failing case
- Each test needs a unique name: `` `shows an error when ${c.name}` `` with backticks (single quotes don't fill in `${...}`)
- One loop = the same steps and the same kind of check. Different checks get separate arrays and loops (errors vs accepted), not an `if` inside the test
- `{ ...checkoutData.validCustomer, firstName: '' }` copies every field, then replaces one (like `{**valid, 'firstName': ''}` in Python)
- Key typos are silent: `firstname: 'A'` adds a **new** key instead of replacing `firstName`, so the test typed "Edwin" and passed without testing a 1-character name. TypeScript doesn't warn unless the array has a type: `const cases: { name: string; info: typeof checkoutData.validCustomer }[] = [...]`
- `--list` shows the generated test names without running them

**Sorting and comparing arrays**

- The sort dropdown is a `<select>`: use `selectOption('Price (low to high)')`, not `click()`. It matches the label or the value (`'lohi'`)
- `getPrices()` is `async` because it talks to the browser (unlike `getItemCard()`, which only builds a locator):
  - `const texts = await this.prices.allTextContents();` gives `['$29.99', '$9.99', ...]`
  - `return texts.map(text => Number(text.replace('$', '')));` gives `[29.99, 9.99, ...]`
  - It must `return` the result, otherwise it gives `undefined`. The return type `Promise<number[]>` makes TypeScript flag a missing return
- `allTextContents()` takes a snapshot and doesn't retry like `expect` (same idea as `isVisible()`)
- JavaScript's default sort is **text** sort: `"15.99"` comes before `"7.99"` because "1" comes before "7". Python's `sorted()` handles numbers; JavaScript doesn't
- For numbers, pass a compare function: `(a, b) => a - b` for low to high, `(a, b) => b - a` for high to low
  - It compares two items: a negative answer means `a` goes first, positive means `b` goes first, zero keeps their order
  - Naming them helps: `const lowToHigh = (a: number, b: number) => a - b;`
- `.sort()` changes the original array. `const copy = prices` doesn't copy it: it's the same array with a second name (like `b = a` for a Python list)
- Make a real copy with `[...prices]`, or use `prices.toSorted(lowToHigh)`, which returns a new sorted array and leaves the original alone. If VS Code underlines `toSorted`, `[...prices].sort(lowToHigh)` does the same
- The test: `expect(prices).toEqual(prices.toSorted(lowToHigh));` compares what the page shows with the correct order
- `toEqual` compares the **contents** of arrays. `toBe` and `===` check whether they're the **same object**
- `expect(something)` with no matcher never fails: the check is in the matcher (`.toEqual(...)`, `.toBe(...)`)
- Checks on values you already have (like arrays) don't need `await`. Only checks that wait on the page do
- Break check: sort high to low but keep the low-to-high check. It must fail (it showed both arrays, reversed)

**Flaky tests: a slow laptop, not a broken test**

- One form test failed only on WebKit, and only sometimes, when the whole suite ran. Once the first name was empty when Continue was clicked; once the checkout page took more than 5 seconds to appear, so the `beforeEach` checkpoint failed
- `--repeat-each=10` runs a test 10 times to check it's reliable: 9 passed, 1 failed
- The trace showed the failing step was the `beforeEach` title check, not the fill: the test never reached the form. Read which step is red before guessing
- With `--workers=1` (one browser at a time) it passed 10 out of 10, so the cause was my laptop being overloaded by many browsers running in parallel, not the test
- Fix: fewer local workers in `playwright.config.ts`: `workers: process.env.CI ? 1 : 2`. CI already used 1 worker
- Don't just rely on retries: they re-run a flaky test until it passes and hide the problem. Gather evidence first (repeat runs, traces, fewer workers)
- Compare a failing trace with a passing one: the 401 errors in the Console tab were Sauce Demo's own background requests, unrelated to the test
- If a test were still flaky with fewer workers, a fix would be retrying the fill until the values stick: `expect(async () => { ... }).toPass()`

**Mistakes to watch for**

- Missing `await`: three times today (`backHome()`, `test.step`, an `expect` in `beforeEach`). A lint rule called `no-floating-promises` can catch these automatically
- Forgetting `goto()` when there's no `beforeEach` to do it
- Unsaved files: turn on File → Auto Save

**Commands and shortcuts**

- `npx playwright test tests/checkout.spec.ts --list --project=chromium`: list test names without running them
- `npx playwright test -g "Sorting by"`: matching tests across all files
- `npx playwright test -g "1 character first name" --project=webkit --repeat-each=10 --workers=1`: run one test 10 times, one at a time
- `--trace retain-on-failure`: keep traces only for failed runs
- `git ls-files pages`: file names as Git stores them
- F2 in VS Code: rename something everywhere it's used


- **Bug report: item total not rounded on the checkout overview**

- **Title:** Item total shows extra decimal places for some baskets
- **Steps:** 1. Log in as `standard_user` 2. Add Sauce Labs Bike Light and Sauce Labs Fleece Jacket 3. Open the cart, check out, fill in the details, continue
- **Expected:** Item total: $59.98
- **Actual:** Item total: $59.980000000000004 (tax and total are rounded correctly)
- **Likely cause:** floating point addition (9.99 + 49.99) displayed without rounding to 2 decimal places
- **Evidence:** test failure, Expected "Item total: $59.98", Received "Item total: $59.980000000000004"

-**Bug report: checkout details input form accepts black spaces as a valid input
- **Steps:** 1. Log in as `standard_user` 2. Add Sauce Labs Bike Light. 3. Open the cart, check out. 4. When filling in the details, fill in either First Name, Last Name, Zip/Postal Code, or any combination of those with only spaces. 5. Click continue
- **Expected** An error message shows asking the user to fill in the right field
- **Actual:** The validation accepts it as valid and moves onto the checkout overview page
- **Evidence:** test failure, Expected "Error: First Name is required", Recieved: Continued onto checkout overview page

**Questions for the product owner (checkout information form)**

- Names containing numbers (e.g. "Edwin2") are accepted. Should they be?
- The postal code isn't checked for format: "12345", "S1 1AA" and "ABC" are all accepted. Which countries do we ship to, and should the format be validated?


# Day 11

- Learned how projects, workers, retries and tags work, and set up a quick smoke test subset
- Added a Mobile Chrome project (smoke tests only), tagged 4 smoke tests and 4 known bugs, and added npm scripts
- Fixed a flaky WebKit problem where the first form field sometimes lost its value

**Projects**

- A project is a named set of settings, and every test runs once per project (e.g. Chromium, Firefox, WebKit)
- A project can be a device too: `Mobile Chrome` emulates a phone screen with touch support
- All tests passed on Mobile Chrome. Locators based on roles, accessible names and test IDs don't depend on layout, so they work on desktop and mobile
- Each extra project runs the whole suite again, so I keep Mobile Chrome for smoke tests only (`grep: /@smoke/` in the project)
- It's emulation, not a real phone (still desktop Chromium underneath). Real-device testing needs a service like BrowserStack

**Workers (Chromium only)**

| Workers | Time | Speed-up compared with 1 worker |
|---|---|---|
| 1 | 1 min 45s | – |
| 2 | 48s | about 2.2× |
| 5 | 26s | about 4× |

- 1 → 2 workers roughly halves the time, because most test time is spent waiting for pages and the network
- The gains shrink as you add more: every worker starts its own browser, and they end up competing for the processor. That's when tests get flaky (Day 10)
- My config: 2 workers locally, 1 on CI. `fullyParallel: true` lets tests in the same file run at the same time, which only works because tests are isolated
- Sharding (`--shard=1/3`) splits a big suite across several CI machines

**Retries**

- `--retries=2` re-runs a failed test up to 2 more times
- A test that fails and then passes on a retry is labelled **flaky** in the report, with a tab for each attempt
- `trace: 'on-first-retry'` records a trace only when a test retries, so CI captures evidence of the first failure
- Demo: a test that fails 50% of the time, run 20 times with 2 retries:
  - 13 passed, 5 flaky, 2 failed
  - Maths: it only shows as failed if all 3 attempts fail, ½ × ½ × ½ = 1 in 8
- 7 of 20 runs failed at least once, but only 2 showed red. Retries hid 5 of 7 failures
- **Risk of retries:** they make CI look healthier than the tests are. "Flaky" is a warning to investigate, not a pass
- **When they're useful:** occasional failures caused by the environment (a slow network, a busy machine) that would otherwise block a whole CI run

**Tags**

- Tag a test in an object between its name and its function: `test('name', { tag: '@smoke' }, async ({ ... }) => { ... })`
- Several tags: `{ tag: ['@known-bug', '@checkout'] }`. Tag a whole group: `test.describe('checkout bugs', { tag: '@known-bug' }, () => { ... })`
- `--grep @smoke` runs only tests with that tag; `--grep-invert @known-bug` runs everything except them; `--list` shows which tests match without running them
- A tag chooses which tests run; `test.fail()` says a test is expected to fail. Known-bug tests have both
- In PowerShell, put tags in quotes: `--grep "@smoke"`. Without quotes PowerShell treats `@smoke` as a variable ("The variable '$smoke' cannot be retrieved")
- A project can run only tagged tests: `grep: /@smoke/` in the Mobile Chrome project

**My smoke tests**

| Smoke test | What it covers | Why |
|---|---|---|
| Checkout journey | login → products → cart → checkout → confirmation | Customers can buy things: the shop's main purpose |
| Wrong password shows an error | Login rejecting bad credentials | Security: a login that accepted any password would be serious |
| Sort low to high | Browsing the products page | A key feature the journey doesn't touch |
| Remove an item from the cart | Changing the cart | Common, and not part of the journey |

- Good smoke tests cover the most important things customers do, are reliable, don't overlap much, and don't include known bugs
- An E2E journey makes a strong smoke test: it answers "can a customer buy something?" Separate login or add-to-cart smoke tests would only overlap with it
- Gaps: logging out and the product detail pages aren't tested yet
- Known bugs tagged `@known-bug` (4): item total rounding, spaces-only first name, spaces-only postal code, `problem_user` product images

**npm scripts**

- In `package.json`: `"test": "playwright test"` and `"test:smoke": "playwright test --grep @smoke"`
- Run with `npm test` (this one doesn't need `run`) and `npm run test:smoke`
- Why: it's a standard convention, it lists the ways to run the suite in one place, it avoids terminal quoting problems, and CI can use the same command
- JSON is strict about commas: a missing or extra one breaks the whole file

**Other annotations**

- `test.skip()`: don't run this test. It can depend on the browser: `test.skip(browserName === 'webkit', 'reason')`
- `test.fixme()`: a test that's broken and needs fixing
- `test.slow()`: triples the test's time limit

**Flaky test, part 2: the first field losing its value**

- During full-suite runs on WebKit, even with 2 workers, the first name was sometimes empty when Continue was clicked: "shows an error when last name missing" received "First Name is required"
- The report showed `Fill "Edwin"` succeeded (green tick, 13ms), but the failure screenshot showed an empty First Name box. Playwright typed it, and the page didn't keep it
- The video didn't show "Edwin" either. Videos only record a frame every few dozen milliseconds, so something that quick can fall between frames. Traces save an exact snapshot at each step, so they're better evidence
- Run on its own, the test passed 40 out of 40. Likely picture: a timing race (the page resets the form just after it appears), made much more likely when the laptop is busy
- Correction to Day 10: fewer workers fixed the slow page loads, but not this. Passing 10 times in a row wasn't enough to rule out a rare problem
- Fix in `fillInfo`: fill all three fields, check each one with `toHaveValue`, and retry the whole group with `toPass`:

```ts
await expect(async () => {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.zipInput.fill(postalCode);

    await expect(this.firstNameInput).toHaveValue(firstName, { timeout: 1000 });
    await expect(this.lastNameInput).toHaveValue(lastName, { timeout: 1000 });
    await expect(this.zipInput).toHaveValue(postalCode, { timeout: 1000 });
}).toPass({ timeout: 10000 });
```

- `toPass` runs the whole group again if anything inside it fails, until it passes or the time limit runs out
- `toHaveValue` checks what's actually in an input box (`toHaveText` doesn't work on inputs)
- A short `{ timeout: 1000 }` on the inner checks keeps each attempt quick; otherwise one attempt would use up 5 seconds
- `expect` in a page object is fine here: it makes sure the action really finished, it doesn't test a requirement
- It greatly narrows the problem but can't completely rule it out (the page could wipe a value after the checks), so I confirmed it with several full runs
- Possible finding (an observation, not a confirmed bug): a real user on a slow phone who starts typing straight away might lose their first few characters

**Commands and shortcuts**

- `npx playwright test --project="Mobile Chrome"`: quotes because the name has a space
- `npx playwright test --project=chromium --workers=1`: one browser at a time
- `npx playwright test tests/flaky-demo.spec.ts --retries=2 --repeat-each=20`: run a test 20 times with retries
- `npx playwright test --grep "@smoke" --project=chromium --list`: list the smoke tests
- `npx playwright test --grep-invert "@known-bug"`: everything except the known bugs
- `npm test`, `npm run test:smoke`
- Ctrl+Shift+V in VS Code: preview a Markdown file (tables show properly)


# 