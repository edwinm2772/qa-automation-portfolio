# QA Automation Portfolio

![Playwright Tests](https://github.com/edwinm2772/qa-automation-portfolio/actions/workflows/playwright.yml/badge.svg)

Automated UI tests for an online shopping platform (Sauce Demo), written with Playwright and TypeScript. I'm building it as I am transitioning into Automated testing from Manual testing.

## The tests include:
- Login works for a valid user, with clear errors for locked-out users, wrong passwords and empty fields
- Adding an item updates the cart badge
- The backpack shows the correct price

## Bugs found
- `problem_user` sees placeholder images instead of product photos.
  The test is kept and marked as a known failure until it's fixed.
- The checkout item total isn't rounded for some baskets (e.g. $59.980000000000004). 
  The test is kept and marked as a known failure.


## Tech
Playwright, TypeScript, GitHub Actions (runs on Chromium, Firefox and WebKit).

## How to run it

```
git clone https://github.com/edwinm2772/qa-automation-portfolio.git
cd qa-automation-portfolio
npm ci
npx playwright install
npx playwright test
npx playwright show-report
```

## What's next
Page objects, API tests, accessibility checks.
My learning notes are in [Notes.md](Notes.md).