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