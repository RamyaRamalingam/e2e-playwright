import { Locator, Page } from "@playwright/test";

export class SuccessPageLocators {
  readonly orderSuccessMessage: Locator;
  readonly manageSubscription: Locator;
  readonly scienceDirectLogOnButton: Locator;
  readonly subscriptionId: Locator;
 readonly orderNumber: Locator;

  constructor(page: Page) {
    this.orderSuccessMessage = page.locator(
      '[data-ui-id="page-title-wrapper"]'
    );
    this.manageSubscription = page.locator(
      '[data-aa-name="manage subscription"]'
    );
    this.scienceDirectLogOnButton = page.locator(
      '[data-aa-name="go to sciencedirect ai"]'
    );
    this.subscriptionId = page.locator('li:has-text("Subscription number") p');
    this.orderNumber = page.locator('li:has(span.row-title:has-text("Order number")) p');
   
  }
}
