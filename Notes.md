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