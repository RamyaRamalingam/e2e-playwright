import { expect,Page } from "@playwright/test";
import { SubscriptionPageLocators } from "../locator/subscriptionPage.locator";
import { CheckoutPage } from "./checkoutPage.actions";
import { ECapturePageActions as EcapturePage } from "@shared/pages/eCapturePage.actions";
import { baseURL } from "../../../global/config/baseURL";
import { step } from "@shared/util/helper";

export class SubscriptionPage {
  private locators: SubscriptionPageLocators;
  public orderNumber!: string;

  constructor(private page: Page) {
    this.locators = new SubscriptionPageLocators(page);
  }

   @step('Verify the payment history section in the subscription page')
   async verifyPaymentHistory(checkoutPage?: CheckoutPage) {
    await this.locators.orderNumber.waitFor({
      state: "visible"});
    this.orderNumber = await this.locators.orderNumber.innerText();

    const subTotal = await this.locators.subTotal.innerText();
    const grandTotal = await this.locators.grandTotal.innerText();
    const taxValue = await this.locators.taxValue.innerText();

     if (checkoutPage) {
      checkoutPage.orderSubtotal = subTotal;
      checkoutPage.grandTotal = grandTotal;
      if (taxValue && taxValue !== "US $0.00") {
        checkoutPage.taxFlag = true;
        checkoutPage.taxValue = taxValue;
      }

      if (checkoutPage.discountFlag) {
        const discountValue = await this.locators.discountValue.innerText();
        checkoutPage.discountValue = discountValue;
      }
       const paymentMethod = await this.locators.paymentMethod.innerText();
       checkoutPage.paymentMethod = paymentMethod;
    }
    return {
            orderNumber: this.orderNumber
        };
  }
 
   @step('Verify the payment method of the subscription')
  async verifyPaymentMethodInSubscription(expectedPayment: string ) {   
  (await this.locators.paymentTitleInOverview.first().innerText()).match(
      expectedPayment,
    );
  }
  
   @step('Click cancel subscription')
   async clickCancelSubscription() {
    if (await this.locators.cancelSubscriptionButton.isVisible())
    {

      await expect(this.locators.cancelSubscriptionButton).toBeEnabled();
      await this.locators.pauseSubscriptionButton.focus();
      await this.page.keyboard.press('Tab'); 
      const loader = this.page.locator('.loading-mask');
      await loader.waitFor({ state: 'hidden' }).catch(() => {});
      await expect(this.locators.cancelSubscriptionButton).toBeEnabled({timeout: 10000});
      await this.locators.cancelSubscriptionButton.click();
      await this.locators.cancelSubscriptionSurveyList.nth(1).waitFor({ state: 'visible' });
      await this.locators.cancelSubscriptionSurveyList.nth(1).click();
      await this.locators.yesCancelSubscriptionButton.waitFor({state: "visible"});
      await this.locators.yesCancelSubscriptionButton.click();
      await this.locators.subscriptionCancelMessage.waitFor({state: "visible"});
      await expect(this.locators.subscriptionCancelMessage).toBeVisible();
      await this.locators.closeButton.click();
    }
  }

   @step('Verify the subscription cancellation message')
   async verifySubscriptionMessage(expectedMessage: string) {
      await this.page.waitForLoadState("domcontentloaded");
      await this.locators.subscriptionCancellationSuccessMessage.waitFor({state: "visible"});
      await expect(this.locators.subscriptionCancellationSuccessMessage).toContainText(expectedMessage);
  }

   @step('Verify the subscription success message')
   async verifySubscriptionSuccessMessage(expectedMessage: string) {
      await this.page.waitForLoadState("domcontentloaded");
      await this.locators.subscriptionSucessMessage.waitFor({state: "visible"});
      await expect(this.locators.subscriptionSucessMessage).toContainText(expectedMessage);
  }

   @step('Click Enable Auto Renewal')
  async clickEnableAutoRenewal() {
     if (await this.locators.enableAutoRenewalButton.isVisible())
    {
      await this.locators.enableAutoRenewalButton.click();
      await this.locators.subscriptionRenewalMessage.waitFor({state: "visible"});
      await expect(this.locators.subscriptionRenewalMessage).toHaveText("Enable auto-renewal");
      await this.locators.yesEnableSubscriptionButton.click();
  }
 }

 @step('Verify the active subscription section is visible')
 async verifyMySubscription() {
    await expect(this.locators.activeSubscriptions).toBeVisible();
  }

  @step('Verify My Plan section visibility')
  async verifyMyPlanSection(expectedStore: string) {
    await expect(this.locators.activePlans).toBeVisible();
    await this.locators.exploreLeapSpacePlanLink.click();
    await expect(this.page).toHaveURL(`${expectedStore.toLowerCase()}/#explore-subscriptions`);
  }

  @step('Verify the explore subscription Link redirection')
 async verifyExploreSubscriptionLink(expectedStore: string) {
  const expectedUrl =
    expectedStore === "USD"
      ? `${baseURL}/#explore-subscriptions`
      : `${baseURL}/${expectedStore.toLowerCase()}/#explore-subscriptions`;

  await Promise.all([
    this.page.waitForURL(expectedUrl),
    this.locators.exploreSubscriptionLink.click(),
  ]);
}
  
 @step('Verify the overview Link')
 async verifyOverviewLink(expectedName: string) {
    await this.locators.overivewTabLink.click();
    await expect(this.locators.accountDetails).toBeVisible();
    await expect(this.locators.accountName).toBeVisible();
    await expect(this.locators.accountEmail).toContainText(expectedName);
  }

 @step('Click Edit payment link in subscription overview')
 async clickEditPaymentLink() {
  await this.locators.editPaymentLink.waitFor({state: "visible"});
  await this.locators.editPaymentLink.click();
 }

  @step('Verify the subscription cancellation message')
 async clickEditManageSubscription() {
   await this.locators.editManageSubscriptionLink.first().waitFor({state: "visible"});
  await this.locators.editManageSubscriptionLink.first().click()
 }

  @step('Click Edit Billing Address')
  async clickEditBillingAddress() {
  await this.locators.editBillingAddress.waitFor({state: "visible"});
  await this.locators.editBillingAddress.click()
   await this.locators.billingAddressCountry.waitFor({ state: "attached" });
    if (await this.locators.billingAddressCountry.isVisible()) {
      await this.locators.billingAddressCountry.selectOption({ value: "IN" });
    }
  await this.locators.billingAddressCity.clear();
  await this.locators.billingAddressCity.fill('Chennai')
  await this.locators.billingAddressZip.clear();
  await this.locators.billingAddressZip.fill('600044');
   await this.locators.billingAddressStreet.clear();
  await this.locators.billingAddressStreet.fill('velachery')
  await this.locators.saveBillingAddressButton.click();
 }

  @step('Verify the modified Billing Address')
  async verifyBillingAddress() {
    const text = (await this.locators.billingAddress.textContent())!
  .replace(/\s+/g, " ")
  .trim();
    await expect(this.locators.billingAddress).toContainText('Billing UAT');
    await expect(this.locators.billingAddress).toContainText('velachery');
    await expect(text).toContain("Chennai, 600044");
    await expect(this.locators.billingAddress).toContainText('India');
  }

   @step('Click Edit Billing Frequency')
  async editBillingFrequency(){
    await this.locators.editBillingFrequency.waitFor({state: "visible"});
    await this.locators.editBillingFrequency.highlight();
    await this.page.waitForLoadState("networkidle");
    await this.locators.editBillingFrequency.click();
  }

   @step('Verify the modified billing frequency')
  async verifyBillingFrequency() {
    await this.locators.changeBillingFrequencyMonthly.click();
    await this.locators.confirmFrequencyChangeButton.click();
    await this.editBillingFrequency();
    await this.locators.changeBillingFrequencyYearly.last().click();
    await this.locators.confirmFrequencyChangeButton.click();
  }
   
   @step('Click Pause Subscription')
 async clickPauseSubscription(): Promise<string> {
   await this.page.waitForLoadState("networkidle");
   const nextPaymentDate = await this.locators.nextPaymentDate.innerText();
   await this.locators.pauseSubscriptionButton.click();
   return nextPaymentDate;
 }

  @step('Verify the next payment date matches the date in the reactivation modal')
 async verifyNextPaymentDate(nextpaymentDate: string )
 {
  await this.page.waitForLoadState("networkidle");
  const subscritionPauseDate = await this.locators.subscriptionPausedDate.innerText();
  const subscriptionNextpaymentDate = new Date(nextpaymentDate);
  const modalDateText = subscritionPauseDate.match(
    /[A-Za-z]{3,9}\s+\d{1,2},\s+\d{4}/
  )?.[0];

  const pausePaymentDate = new Date(modalDateText!);
  expect(subscriptionNextpaymentDate.getTime()).toBe(pausePaymentDate.getTime());
  
  subscriptionNextpaymentDate.setDate(subscriptionNextpaymentDate.getDate() + 2);
  const reactivationDate = `${String(subscriptionNextpaymentDate.getMonth() + 1).padStart(2, "0")}/
  ${String(subscriptionNextpaymentDate.getDate()).padStart(2, "0")}/${subscriptionNextpaymentDate.getFullYear()}`
  .replace(/\s+/g, "");
  await this.locators.subscriptionDatePicker.fill(reactivationDate);
  await this.locators.confirmPauseButton.click();
  await expect(this.locators.reactivationSuccessMessage).toContainText(
  "Your subscription to LeapSpace will reactivate on"
);
  await this.locators.reactivationClosebutton.last().click();
 }
}

 