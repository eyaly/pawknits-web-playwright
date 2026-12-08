# PawKnits Web – Playwright

Playwright tests for the PawKnits demo website
(`/Users/eyal.yovel/Documents/github/demos/Apps/PawKnits-Web`).

## 0. Start the website first

The tests run against the site on http://localhost:3000, so start it in its own terminal and leave it running:

```bash
cd /Users/eyal.yovel/Documents/github/demos/Apps/PawKnits-Web
node server.js
```

Demo login: `standard_user` / `secret_sauce` (tick the terms checkbox).
Demo cards: `4242 4242 4242 4242` is approved, `4000 0000 0000 0002` is declined.

## 1. Create the Playwright framework

Run this once, inside this folder:

```bash
npm init playwright@latest
```

Answer the questions:

| Question | Answer |
|---|---|
| TypeScript or JavaScript? | **TypeScript** |
| Where to put your end-to-end tests? | **tests** |
| Add a GitHub Actions workflow? | your choice (`true` adds `.github/workflows/playwright.yml`) |
| Install Playwright browsers? | **true** |

It creates:

```
playwright.config.ts     settings: browsers, baseURL, reporter, retries
tests/example.spec.ts    a sample test (delete it once you have your own)
package.json             with @playwright/test
```

Tip: in `playwright.config.ts`, uncomment the `baseURL` line under `use:` so tests can say
`page.goto('/')` instead of the full address:

```ts
use: {
  baseURL: 'http://localhost:3000',
  trace: 'on-first-retry',
},
```

## 2. Record a test with codegen

```bash
npx playwright codegen http://localhost:3000
```

Two windows open:

- **A browser** – use the site as a user would: log in, add items, check out.
- **Playwright Inspector** – writes the test code as you click.

While recording:

- Use **Assert visibility / Assert text / Assert value** (toolbar buttons) to add checks, for example that
  `Payment successful!` is shown at the end. A test without assertions only proves nothing crashed.
- Use **Pick locator** to see which locator Playwright would use for an element.
- Set the **Target** dropdown to **Playwright Test** (TypeScript).

When you're done, copy the code into a new file in `tests/`. Test files must end in `.spec.ts`:

```
tests/
  login.spec.ts
  select-items.spec.ts
  checkout.spec.ts
```

Each file should stand on its own (log in, add items…), because Playwright runs files in parallel and in no
fixed order.

To save the recording straight to a file:

```bash
npx playwright codegen http://localhost:3000 --output tests/login.spec.ts
```

### Clean up the recorded code

Codegen gives you a starting point, not a finished test. Usually you will:

- Give the test a clear name: `test('locked user sees an error', ...)`.
- Remove extra clicks you made by accident.
- Prefer stable locators. The site gives every element a `data-test` attribute. To make `getByTestId`
  use it, add this to `use:` in `playwright.config.ts`:

  ```ts
  testIdAttribute: 'data-test',
  ```

  Then: `page.getByTestId('login_button')`.

Example `tests/login.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('valid user can log in', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByLabel('I agree to the terms and conditions').check();
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('button', { name: 'Add to cart' }).first()).toBeVisible();
});

test('locked user sees an error', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.getByPlaceholder('Username').fill('locked_out_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByLabel('I agree to the terms and conditions').check();
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByText('Sorry, this account has been locked out.')).toBeVisible();
});
```

## 3. Run and debug tests with UI mode

```bash
npx playwright test --ui
```

UI mode is the easiest way to work on tests:

- The left panel lists every test. Click ▶ to run one test, a file, or all of them.
- Click a test to see each step on a timeline, with a screenshot of the page before and after each action.
- The **Locator** tab (or the pick button) lets you hover the page and get a locator for any element.
- **Watch** (the eye icon) re-runs a test automatically each time you save its file.
- Pick the browsers to run in the **Projects** filter (chromium, firefox, webkit).

## Other useful commands

```bash
npx playwright test                         # run all tests, headless, all browsers
npx playwright test tests/login.spec.ts     # run one file
npx playwright test --project=chromium      # one browser only
npx playwright test --headed                # watch the browser while it runs
npx playwright test --debug                 # step through with the Inspector
npx playwright show-report                  # open the last HTML report
```

Run one file, in Chromium only, with the browser visible (headed):

```bash
npx playwright test tests/login.spec.ts --project=chromium --headed
```

Because the config has `fullyParallel: true`, the tests in the file still run in parallel: with 5 tests you
see up to 5 Chrome windows open at the same time (one per worker), and they close quickly. To watch the tests
one by one, add `--workers=1`: a single worker runs the 5 tests in order, each in a fresh window:

```bash
npx playwright test tests/login.spec.ts --project=chromium --headed --workers=1
```

### Workers (parallel runs)

A worker is a separate process with its own browser; more workers run more tests at the same time.
By default the config uses 1 worker on CI and half your CPU cores locally
(`workers: process.env.CI ? 1 : undefined`). Override it for one run:

```bash
npx playwright test --workers=1             # one test at a time, in order (handy for debugging)
```

```bash
npx playwright test --workers=4             # up to 4 tests at the same time
```

## Demo: make the tests fail on purpose

The website has a switch in `PawKnits-Web/config.json`:

```json
{ "brokenLocators": true }
```

When it is `true`, the username and password fields get different `id` / `data-test` values
(`user_name_field`, `pass_word_field` instead of `login_username`, `login_password`). Tests that use
`getByTestId('login_username')` or `#login_username` then fail, while tests that use the placeholder or the
`name` attribute still pass. Reload the page after changing it; no server restart is needed.
