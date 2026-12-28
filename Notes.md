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