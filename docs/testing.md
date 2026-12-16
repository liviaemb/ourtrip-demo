# Testing the fictional trip

Use Node 24 from the repository root. Browser tests start a production preview on 127.0.0.1:4181. Rebuild after application changes. Run commands sequentially because Playwright reuses the port and cleans its output directories.

```sh
npm ci
npm audit
npm run lint
npm run typecheck
npm test
npm run build
npm run check:build
npx playwright install --with-deps chromium
npm run test:browser
```

Use `CHROMIUM_PATH` to point to an existing Chromium binary instead of installing the bundled browser. Desktop Chrome and Pixel 7 both use Chromium. Pixel 7 emulates mobile viewport, touch and device settings. PDF viewer support depends on the browser.

## Selecting tests

```sh
npm run test:e2e
npm run test:bdd
npm run test:bdd -- --list
npm run test:bdd -- --grep '@smoke'
npm run test:bdd -- --grep '@financial|@persistence' --grep-invert '@negative'
npx bddgen && npx playwright test --project="BDD Pixel 7" --grep '@mobile'
npx playwright show-report
```

Playwright matches tags with regular expressions. Tags overlap. Each count below is per profile.

| Tag | Cases | Focus |
| --- | ---: | --- |
| @regression | 85 | Complete BDD suite |
| @smoke | 18 | Navigation, shortcuts, planning and money |
| @negative | 24 | Invalid inputs and recovery |
| @financial | 23 | Budget, shares, spending and saved amounts |
| @persistence | 9 | Reload and storage behavior |
| @security | 11 | Visitor isolation, traffic, literal text and file checks |
| @mobile | 7 | Responsive layouts and original mobile journeys |
| @attachments | 14 | Local images and documents |

## Coverage matrix

The 61 scenario and outline declarations expand to 85 executable cases with each example row counted once. Each runs on both profiles for 170 BDD executions. The original portfolio file contributes two of those cases. The 10 independent E2E workflows add 20 executions. Three Node tests run separately.

| Feature file in tests/bdd | Cases | Executions | Behaviors |
| --- | ---: | ---: | --- |
| navigation | 5 | 10 | Current link, history, brand, fallback and skip link |
| home | 6 | 12 | Route, reservation, pass, balance, shared bill and album shortcuts |
| itinerary | 7 | 14 | Chronology, same-day visits, date limits, required fields and distinct cities |
| wallet | 11 | 22 | Income, expenses, sign changes, cent limits, overdraft and budget recovery |
| split | 9 | 18 | Equal shares, remainders, payer changes, debts and invalid precision |
| bookings | 5 | 10 | Planning, status, check-in details and required fields |
| tickets | 5 | 10 | Add, rename, cancel, empty list, whitespace and title length |
| gallery | 4 | 8 | Sample scenes, attribution and captions |
| recap | 5 | 10 | Highlights, credits, spending, shared expenses and read-only photos |
| attachments | 11 | 22 | Signatures, decoding, size limits, restoration, deletion and renaming |
| persistence | 6 | 12 | Saved money, independent collections, corrupt data, failed writes and reset |
| isolation | 4 | 8 | Local traffic, fresh visitor, unrelated preferences and literal markup |
| responsive | 5 | 10 | Breakpoint, menu dismissal, narrow form and resizing |
| portfolio | 2 | 4 | Original booking reset and rejected gallery PDF |
| **Total** | **85** | **170** | |

## Architecture and maintenance

- Write behavior in English in `tests/bdd/*.feature`. Use a Background for shared preconditions and examples for meaningful differences in input and outcome. Add the tag at the narrowest useful scope.
- Each browser command runs playwright-bdd generation. The generated specs under `.features-gen/` import the extended test from `steps.ts`. Edit the features and steps directly. The test fixture creates a Trip page object for each scenario in Playwright's fresh context. Local storage, IndexedDB, request observations and injected storage failures stay scoped to that context.
- `trip.ts` owns section paths, navigation, card lookup and form actions. `steps.ts` binds domain language to actions and observable results. Scope field updates to the open dialog and actions to the named record. Use locator assertions, storage completion and download events for synchronization.
- Money examples contain independently calculated expectations. For €10.01 the three shares are €3.34, €3.34 and €3.33. The earlier travelers receive the two extra cents even when Nina pays. Node tests cover the decimal parser separately.
- `files.ts` creates synthetic payloads in memory from public samples. Use only synthetic data. Traces, screenshots and reports can expose page contents and entered values.

## CI and diagnosis

The read-only workflow runs quality (audit, lint, types, canary build and privacy checks), unit, E2E and BDD jobs independently. Each browser job uploads its HTML report and JUnit XML even after failures. The BDD job also uploads Cucumber JSON. Failure artifacts include retained traces, screenshots and available error context. Artifacts expire after seven days.

Local outputs are `playwright-report/index.html`, `reports/junit.xml`, `reports/cucumber.json` and `test-results/`. Cucumber JSON describes BDD executions only. Use `npx playwright show-trace path/to/trace.zip` to inspect a failure. Copy reports before another run if you need to retain them.
