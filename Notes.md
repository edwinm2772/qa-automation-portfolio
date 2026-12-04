
Day 1
----------------------------------
Config File

Config file dictates how the tests live and run as well as the report afterwards, changing anything in there will change it for all of them.

Useful parts to understand:
projects = browsers, so at the moment 2 tests with 3 browsers is 6 runs

On my pc, I want quick and honest feedback whilst writing tests, on CI I would want a dependable check that protects everyones code.
Ideally, Locally I optimise for fast feedback while writing tests. In CI I optimise for reliability and catching mistakes: retries with traces for flaky failures, a single worker for stability, and forbidOnly so nothing gets skipped by accident.

Local you can run only 1 test if you'd like, with the default CI setup you have to run all of them one after another

Useful extra commands:
npx playwright test --project=chromium to only run in chrome rather than all the browsers
npx playwright test --headed would open the real browser window to watch the tests run
---------------------------------------

Workflow File

Workflow file runs on every push and pull request to main
Each run uses a fresh linux machine, so it needs to install all of the packages and dependencies first.
Report gets uploaded whether tests fail or pass.

A test that fails and then passes on a retry is marked as "flaky" which is something I would need to investigate.
---------------------------------------

How to push to git

git status: shows what has changed
git add …: stage the file, so it is in the next commit
git commit: saves a snapshot with a message for describing the change
git push: uploads the files

Useful tags for git commit:
-m "..." : commit message
-a: stages all modified files git already tracks (doesn't include new files)
-am "...": a and m added together
--amend: changes last commit, e.g.fix typo, only use before pushing
-v show full list of changes whilst you write the message

example:
git commit -m "Update day 1 notes"


