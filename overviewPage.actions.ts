import { expect, Page } from "@playwright/test";
import { OverviewPageLocators } from "../locator/overviewPage.locator";
import { step } from "@shared/util/helper";

export class OverviewPage {
  private locators: OverviewPageLocators;

  constructor(private page: Page) {
    this.locators = new OverviewPageLocators(page);
  }
   
  @step('Verify purchased plan type in the overview page')
  async verifyPurchasedPlan(planType: string,subtotal: string) {
         await expect(this.locators.planType).toHaveText(planType);
         await expect(this.locators.subTotal).toHaveText(subtotal);

    }
 
}