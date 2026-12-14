---
description: "Task recipes for the ecom-qe-automation-playwright Playwright framework. USE FOR: scaffolding a new page object (locator + action + fixture), writing a new test, the IOP/D2R order-validation pattern, debugging failures, and looking up shared utilities. For conventions, env vars, tags, and BrowserStack config, defer to .github/copilot-instructions.md."
---

# ecom-qe-automation-playwright — Task Recipes

> **Conventions, env vars, tags, and BrowserStack config are NOT repeated here** — they live in the single source of truth: [.github/copilot-instructions.md](../copilot-instructions.md). This file is the copy-paste playbook for common tasks. If a recipe and the rules file ever disagree, the rules file wins.

## Quick commands

```bash
# Local (APP + URL required)
APP=global URL=https://shop.elsevier.com npx playwright test --grep @GlobalSmoke --project='Desktop Chrome'

# BrowserStack (via the SDK, single root config)
APP=iop URL=https://business.elsevier.com browserstack-node-sdk playwright test \
  --grep @usSmoketest --project='chrome@latest:Windows 11@browserstack' --config playwright.bs.config.ts

# Docker (no browser install)
APP=global URL=https://shop.elsevier.com docker compose run --rm playwright

npm run lint && npx playwright show-report report
```

Named scripts: `<app>:<env>:<testSet>:<region>:<runner>`. Full env-var and tag tables are in copilot-instructions.md.

---

## Recipe: scaffold a new page object

### 1. Locator (`pages/locator/<page>.locator.ts`) — selectors only, no waits/assertions
```typescript
import { Locator, Page } from '@playwright/test';

export class MyPageLocators {
    readonly submitButton: Locator;
    readonly emailInput: Locator;

    constructor(page: Page) {
        this.submitButton = page.getByTestId('submit-btn');
        this.emailInput = page.getByTestId('email-input');
    }
}
```

### 2. Action (`pages/action/<page>.actions.ts`) — logic + assertions, every public method `@step()`
```typescript
import { expect, Page } from '@playwright/test';
import { step } from '@shared/util/helper';
import { MyPageLocators } from '../locator/<page>.locator';

export class MyPageActions {
    private locators: MyPageLocators;

    constructor(private page: Page) {
        this.locators = new MyPageLocators(page);
    }

    @step()
    async fillEmail(email: string) {
        await this.locators.emailInput.fill(email);
    }

    @step()
    async submit() {
        await this.locators.submitButton.click();
        await expect(this.locators.submitButton).not.toBeVisible();
    }
}
```

### 3. Register in fixtures (`fixtures/fixtures.ts`)
```typescript
myPage: async ({ page }, use) => {
    await use(new MyPageActions(page));
},
```

### 4. Write the test — import `{ test }` from fixtures, tag it
```typescript
import { test } from '../fixtures/fixtures';

test('User can submit form @GlobalSmoke', async ({ myPage }) => {
    await myPage.fillEmail('user@example.com');
    await myPage.submit();
});
```

> The "why" behind these shapes (POM rules, tagging, secrets, no `networkidle`) is in copilot-instructions.md → Page Object Model / Test Files.

---

## Recipe: order validation (IOP / D2R E2E)

After payment, validate the order across three systems:
```typescript
// 1. Magento API
await magentoValidation({ ecapturePage, reviewAndPaymentPage, testData, userName, countryCode });

// 2. ORR API (includes /events error scan)
await orrValidation({ ecapturePage, reviewAndPaymentPage, cartPage, testData, userName });

// 3. Email confirmation via IMAP
await emailValidation.verifyOrderConfirmationMail({ ecapturePage, reviewAndPaymentPage });
```

Shared implementations live in `shared/utilities/`; app-level wrappers in `apps/<app>/utilities/` supply app-specific config.

---

## Recipe: debugging failures

1. **HTML report:** `npx playwright show-report report`
2. **Trace:** open `trace.zip` from `test-results/` in the Playwright Trace Viewer
3. **BrowserStack session:** open the BrowserStack Automate dashboard for the current build and locate the session by test title
4. **Adobe HAR failures:** check `har-urls/` for the captured HAR URL (`bsHarCapture`)
5. **Magento/ORR validation failures:** check the response status logged to console
6. **Flaky on CI:** `retries` is set for CI runs — look for a missing element wait
7. **Timeouts:** bump per-test with `test.setTimeout()` for long checkout flows

---

## Shared utilities quick reference

Check these before writing a new helper (cross-app helpers belong in `shared/utilities/`):

| Utility | Import from | Purpose |
|---------|-------------|---------|
| `step()` / `formatAddress()` | `@shared/util/helper` | `@step()` decorator; address formatting for assertions |
| `magentoValidation` | `@shared/utilities/magentoValidation` | Validate order in Magento REST API |
| `orrValidation` | `@shared/utilities/orrValidation` | Validate order in ORR API + `/events` scan |
| `emailUtility` / `emailValidation` | `@shared/utilities/emailUtility` · `emailValidation` | IMAP retrieval / order-confirmation checks |
| `convertCurrency` | `@shared/utilities/convertCurrency` | Currency string → number |
| `dismissCookieBanner` | `@shared/utilities/dismissCookieBanner` | Dismiss the OneTrust banner |
| `adobetrackUtility` | `@shared/utilities/adobetrackUtility` | Adobe Analytics HAR capture/validation |
| `generateEmailAdress` | `@shared/utilities/generateEmailAdress` | Unique test email generation |
| `mobileFlagFixture` / `bsHarCapture` | `@shared/bsHooks` | Mobile-session fixture; BrowserStack HAR capture |

> Exact exported names can shift — confirm against the file before importing.
