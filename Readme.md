# QA Automation Portfolio

![Playwright Tests](https://github.com/edwinm2772/qa-automation-portfolio/actions/workflows/playwright.yml/badge.svg)

Automated UI tests for a demo online shop (Sauce Demo), written with Playwright and TypeScript. I'm building it as I move from manual to automated testing.

## What's tested
- **Checkout journey (end to end):** log in, add two items, check the cart, check out, check the order totals, and see the confirmation. Split into named steps, so a failure shows which screen broke
- **Login:** a valid user logs in; locked-out users, wrong passwords and empty fields show the right errors
- **Cart:** adding and removing items, and the cart badge count
- **Checkout form validation:** data-driven tests chosen with equivalence partitioning and boundary values: each missing field, all fields empty, 1-character and very long inputs, and real names with apostrophes, hyphens, accents and spaces
- **Sorting:** prices really are in order after sorting low to high and high to low

## How it's built
- **Page Object Model:** one class per screen holds its locators and actions, so tests read like a list of steps
- **Fixtures:** tests ask for the page objects they need, and Playwright creates them
- **Test data in one place:** users and checkout details live in `data/`
- **Tags:** `@smoke` marks 4 key tests for a quick check; `@known-bug` marks tests for bugs that haven't been fixed
- **Cross-browser:** runs on Chromium, Firefox and WebKit, plus mobile emulation (Mobile Chrome) for the smoke tests
- **CI:** GitHub Actions runs everything on every push, with retries and traces recorded for failures

## Bugs found
- `problem_user` sees placeholder images instead of product photos
- The checkout item total isn't rounded for some baskets (e.g. $59.980000000000004)
- The checkout form accepts a first name or postal code made only of spaces

Each bug has a test that's kept and marked as a known failure until it's fixed. Full bug reports are in [Notes.md](Notes.md).

## How to run it
You'll need Node.js and Git installed.

```
git clone https://github.com/edwinm2772/qa-automation-portfolio.git
cd qa-automation-portfolio
npm ci
npx playwright install
npm test                 # all tests, all browsers
npm run test:smoke       # just the 4 smoke tests
npx playwright show-report
```

## What's next
Reviewing AI-written tests, API tests, and accessibility checks.
My learning notes are in [Notes.md](Notes.md).