import { expect, Page } from "@playwright/test";
import { SuccessPageLocators } from "../locator/sucessPage.locator";
import { SubscriptionPageLocators } from "../locator/subscriptionPage.locator";
import { step } from "@shared/util/helper";

export class SuccessPage {
  private locators: SuccessPageLocators;
  private subscriptionPage!: SubscriptionPageLocators;
 

  public subscriptionId?: string;
  public orderNumber?: string;

  constructor(private page: Page) {
    this.locators = new SuccessPageLocators(page);
  }

   @step('Verify the success page redirection Link')
  async verifySuccessPageRedirection(expectedTitle: string) {
    await this.locators.manageSubscription.waitFor({ timeout: 200000 });
    await expect(this.page.url()).toContain(expectedTitle);
  }

   @step('Verify the subscription order success message')
  async verifyOrderSuccessMessage() {
    await this.locators.orderSuccessMessage.waitFor({
      state: "visible",
      timeout: 30000,
    });
  }

   @step('Get the subscription subscription Id')
  async getSubscriptionId(currencyCode: string) {
      if (currencyCode === "INR") {
    const text = await this.locators.orderNumber.textContent();
    this.subscriptionId = text?.trim() ?? "";
  } else{
    const subscriptionText = await this.locators.subscriptionId.textContent();
    const subscriptionId = subscriptionText?.match(/\(#(S-\d+)\)/)?.[1];
    this.subscriptionId = subscriptionId;
   }
  }

   @step('Verify the ScienceDirect Logo BUtton')
  async verifyScienceDirectLogOnButton() {
    await this.locators.scienceDirectLogOnButton.isVisible();
  }

   @step('Click manage subscription')
  async clickManageSubscription() {
    await this.locators.manageSubscription.click();
  }

}
