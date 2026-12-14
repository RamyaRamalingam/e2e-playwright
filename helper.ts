import { type Locator, Page, test } from '@playwright/test';

/**
 * Decorator that wraps a class method in a named Playwright test step.
 * Usage: @step() or @step('Custom step name') or @step((self, ...args) => `step with ${args[0]}`)
 */
export function step(stepName?: string | ((self: any, ...args: any[]) => string)) {
    return function decorator(target: Function, context: ClassMethodDecoratorContext) {
        return function replacementMethod(this: any, ...args: any[]) {
            const name = typeof stepName === 'function'
                ? stepName(this, ...args)
                : stepName || `${this.constructor.name}.${context.name as string}`;
            return test.step(name, async () => {
                return await target.call(this, ...args);
            });
        };
    };
}

export async function loadingHandler(page: Page): Promise<void> {
   const spinner = page.locator('.loading-mask:visible').first();

    await page.addLocatorHandler(spinner, async () => {
        console.log(`[spinner] detected at ${new Date().toISOString()}, waiting...`);
        await spinner.waitFor({
            state: 'hidden',
            timeout: 20000,
        });
        console.log(`[spinner] gone at ${new Date().toISOString()}`);
    });
}
/**
 * Formats an address object into a multi-line string for assertion purposes.
 */
export function formatAddress(addressDetails: {
    firstName: string;
    lastName: string;
    streetAddress: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
}): string {
    return `${addressDetails.firstName} ${addressDetails.lastName}\n${addressDetails.streetAddress}\n${addressDetails.city}\n${addressDetails.state}\n${addressDetails.postalCode}\n${addressDetails.country}`;
}

export async function isOptionSelected(option: Locator): Promise<boolean> {
    const className = (await option.getAttribute('class')) ?? '';
    const isAriaChecked = (await option.getAttribute('aria-checked')) === 'true';
    const isAriaSelected = (await option.getAttribute('aria-selected')) === 'true';
    return isAriaChecked || isAriaSelected || className.includes('selected');
}

export async function amountLocatorPresence(locator: Locator): Promise<string> {
    return (await locator.isVisible()) ? await locator.innerText() : '0';
}
