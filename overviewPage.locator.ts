import { Locator, Page } from "@playwright/test";

export class OverviewPageLocators {

  readonly subTotal: Locator;
  readonly planType: Locator;


  constructor(page: Page) {
   
    this.subTotal = page.locator('div.content[data-bind*="subscription_product_price"]');
    this.planType = page.locator('div.content[data-bind*="getOtpBillingFrequency"]');
  }
}
