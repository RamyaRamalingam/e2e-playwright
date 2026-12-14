import { Page } from '@playwright/test';
export async function cookieBannerHandler(page: Page): Promise<void> {
    const acceptButton = page.locator(
        '#onetrust-accept-btn-handler, [data-testid="cookie-banner-dismiss-button"], [data-testid="accept-all-cookies-button"]',
    );
    await page.addLocatorHandler(acceptButton.first(), async (button) => {
        await button.click();
    });
}

