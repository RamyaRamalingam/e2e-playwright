import { expect, Page } from "@playwright/test";
import { CheckoutPageLocators } from "../locator/checkoutPage.locator";
import { convertCurrency } from "../../../../shared/utilities/convertCurrency";
import { step } from "@shared/util/helper";

export class CheckoutPage {
  private locators: CheckoutPageLocators;
  public  paymentMethod = "";
  public discountFlag: boolean = false;
  public taxFlag: boolean = false;
  public discountValue?: string;
  public taxValue!: string;
  public grandTotal?: string;
  public orderSubtotal?: string;
  public serviceFee?: string;
  public  priceExcludingTaxValue?: string;
  public  cartPageTax?: string;
  public  cartPageServiceFee?: string;
  public  cartPageTotalOrderAmount?: string;


  constructor(private page: Page) {
    this.locators = new CheckoutPageLocators(page);
  }

   @step('DismissCookie if present')
  private async dismissCookieOverlayIfPresent() {
    const overlayBackdrop = this.page.locator(".onetrust-pc-dark-filter");
    const cookieOverlay = this.page.locator("#onetrust-consent-sdk");

    const overlayVisible = await cookieOverlay
      .isVisible({ timeout: 5000 })
      .catch(() => false);
    if (!overlayVisible) return;

    const apiDismissed = await this.page
      .evaluate(() => {
        const ot = (window as any).OneTrust;
        if (ot?.AllowAll) {
          ot.AllowAll();
          return true;
        }
        if (ot?.AcceptAll) {
          ot.AcceptAll();
          return true;
        }
        return false;
      })
      .catch(() => false);

    if (!apiDismissed) {
      const acceptAllCookiesButton = this.page.getByRole("button", {
        name: "Accept all cookies",
      });
      const legacyAcceptButton = this.page.locator(
        "#onetrust-accept-btn-handler",
      );

      if (
        await acceptAllCookiesButton
          .isVisible({ timeout: 3000 })
          .catch(() => false)
      ) {
        await acceptAllCookiesButton.click();
      } else if (
        await legacyAcceptButton
          .isVisible({ timeout: 3000 })
          .catch(() => false)
      ) {
        await legacyAcceptButton.click();
      } else {
        await this.page.evaluate(() => {
          const style = document.createElement("style");
          style.textContent =
            "#onetrust-consent-sdk, .onetrust-pc-dark-filter { display: none !important; visibility: hidden !important; pointer-events: none !important; }";
          document.head.appendChild(style);
        });
      }
    }

    await cookieOverlay
      .waitFor({ state: "hidden", timeout: 10000 })
      .catch(() => undefined);
    await overlayBackdrop
      .waitFor({ state: "hidden", timeout: 5000 })
      .catch(() => undefined);
  }

   @step('Verify customer Email is present')
  async verifyCustomerEmail(userName: string) {
    await this.page.waitForLoadState("domcontentloaded");
    await this.dismissCookieOverlayIfPresent();
    await expect(this.locators.customerEmail).toBeVisible({ timeout: 4000 });
  }

   @step('Return the customer email in the checkoutpage')
  async getCustomerEmail(): Promise<string> {
    await this.page.waitForLoadState("domcontentloaded");
    await this.dismissCookieOverlayIfPresent();
    const userEmail: string = await this.locators.customerEmail.innerText();
    return userEmail;
  }

   @step('Verify Order Summary section in checkoutpage')
  async verifyOrderSummarySection(amount: string) {
    await this.page.waitForLoadState("domcontentloaded");
    await this.dismissCookieOverlayIfPresent();
    await expect(this.locators.orderSubTotal).toBeVisible();
    await expect(this.locators.discountCode).toBeVisible();

    this.orderSubtotal = await this.locators.orderSubTotal.innerText();
    if (await this.locators.serviceFee.isVisible({ timeout: 20000 })){
    this.serviceFee = await this.locators.serviceFee.innerText();
  }
   if (await this.locators.discountValue.isVisible())
      this.discountValue = await this.locators.discountValue.innerText();
  }

   @step('Enter Billing Address in checkoutpage')
  async enterBillingAddress(  country: string,
    street: string,
    city: string,
    postcode: string,
    state: string,) {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.billingAddressCountry.waitFor({ state: "attached" });
    if (await this.locators.billingAddressCountry.isVisible()) {
      await this.locators.billingAddressCountry.selectOption({ value: country });
    }
   await this.locators.billingAddressState.waitFor({ state: "attached", timeout: 3000 }).catch(() => {});
  if (await this.locators.billingAddressState.isVisible()) {
    await this.locators.billingAddressState.selectOption(
      { value: state },
      { force: true },
    );
  }
   
    await this.locators.billingAddressCity.waitFor({ state: "attached" });
    await this.locators.billingAddressCity.fill(city, { force: true });

    await this.locators.billingAddressZipCode.fill(postcode, { force: true });
    await this.locators.billingAddressStreet.fill(street, {
      force: true,
    });
  }

   @step('Click Review And Pay Button')
  async clickReviewAndPay() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.dismissCookieOverlayIfPresent();
    await expect(this.locators.reviewAndPayButton.first()).toBeVisible();

    await this.locators.reviewAndPayButton
      .filter({ has: this.page.locator(":visible") })
      .click();
  }

  
   @step('Click Continue to Checkout Button')
  async clickContinueCheckout() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.dismissCookieOverlayIfPresent();
    await expect(this.locators.continueToCheckoutButton.first()).toBeVisible();

    await this.locators.continueToCheckoutButton
      .filter({ has: this.page.locator(":visible") })
      .click();
  }

  @step('Click Accept Terms and Conditions')
  async clickAcceptTermsAndConditions() {
   await this.dismissCookieOverlayIfPresent();
   await expect(this.locators.acceptTermsAndConditions.first()).toBeVisible();
   await this.locators.acceptTermsAndConditions.first().click();
  }

   @step('Click continue Checkout After clicking Terms and conditions')
  async clickContinueCheckoutAfterTerms() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.dismissCookieOverlayIfPresent();
    await expect(this.locators.continueCheckoutAfterTermsButton).toBeVisible();
    await this.locators.continueCheckoutAfterTermsButton.click();
  }

   @step('Verify the url is navigated to the expected page')
  async verifyPageUrl(expectedTitle: string) {
    await this.page.waitForURL(expectedTitle, { timeout: 3000 });
    await expect(this.page.url()).toContain(expectedTitle);
  }

   @step('Capture the Tax Amount grand total and subtotal in the checkout page')
   async verifyTaxAmount() {
      const taxExists = await this.locators.taxValue.waitFor({ state: "visible" })
      .then(() => true)
      .catch(() => false);
   if(taxExists) { 
       await expect
      .poll(async () => await this.locators.grandTotal.textContent(), {
       timeout: 15000,
    }).not.toBe(this.orderSubtotal);
  }

    await expect(this.locators.orderSubTotal).toBeVisible();
    this.orderSubtotal = await this.locators.orderSubTotal.innerText();
       
    if(await this.locators.taxValue.count() === 1) {
      this.taxValue = (await this.locators.taxValue.textContent()) ?? '';
        await this.locators.taxValue.waitFor({ state: "visible" });
        this.taxFlag = true;
        this.taxValue = await this.locators.taxValue.innerText();
        this.taxValue = this.taxValue?.split('%')[1]?.trim() ?? this.taxValue;
      }
    else if (await this.locators.taxValue.count() === 0) this.taxFlag = false;

    
    // Re-capture grand total — if the checkout page shows pre-tax grand total
    // and tax exists, compute the tax-inclusive grand total for email validation

    this.grandTotal = await this.locators.grandTotal.innerText();
    if (this.taxFlag && this.taxValue && this.orderSubtotal) {
      const subtotalNum = parseFloat(
        (this.orderSubtotal ?? "0").replace(/[^\d.,]/g, "").replace(",", ""),
      );
      const taxNum = parseFloat(
        (this.taxValue ?? "0").replace(/[^\d.,]/g, "").replace(",", ""),
      );
      const grandTotalNum = parseFloat(
        (this.grandTotal ?? "0").replace(/[^\d.,]/g, "").replace(",", ""),
      );
      // If the grand total equals the subtotal (pre-tax), compute the inclusive total
      if (
        !isNaN(subtotalNum) &&
        !isNaN(taxNum) &&
        !isNaN(grandTotalNum) &&
        Math.abs(grandTotalNum - subtotalNum) < 0.01
      ) {
        const prefix = this.grandTotal?.match(/^[^\d]*/)?.[0] ?? "";
        this.grandTotal = prefix + (subtotalNum + taxNum).toFixed(2);
      }
    }
    return{
      grandTotal: this.grandTotal,
      orderSubtotal: this.orderSubtotal,
      taxValue: this.taxValue      
    }
  }
  @step('Verify Ecapture section is present in Checkout page')
  async verifyEcaptureSection() {
    await this.page.waitForLoadState("domcontentloaded");  
    await expect(this.locators.paypal).toBeVisible({ timeout: 30000,});
  }

   @step('Verify the ecapture page total is the same as checkout page')
    async verifyEcapturePageOrderTotal(amount: string) {
      await this.locators.orderTotal.waitFor({
        state: "visible"});
      await expect(this.locators.orderTotal).toHaveText(amount);
    }
  
    @step('Verify the value of Todays payement in ecapture matches the checkoutpage')
    async verifyEcapturePageTodaysPayment(amount: string) {
      await this.locators.todaysPayment.waitFor({
        state: "visible",
        timeout: 30000,
      });
      await expect(this.locators.todaysPayment).toHaveText(amount);
    }
  
    @step('Verify the value of Order subtotal in ecapture matches the checkoutpage')
    async verifyEcapturePageCartSubTotal(amount: string) {
      await this.locators.orderSummarySubTotal.waitFor({
        state: "visible"});
      await expect(this.locators.orderSummarySubTotal).toHaveText(amount);
    }
  
    @step('Verify the value of Order subtotal in ecapture matches the checkoutpage')
    async verifyEcapturePageRedirection(expectedTitle: string) {
      await this.locators.orderSummarySubTotal.waitFor({ state: "visible"});
      await expect(this.page.url()).toContain(expectedTitle);
    }
  
    @step('Click pay and place order')
    async payAndPlaceOrder() {
      await this.locators.payAndPlaceOrder.waitFor({ state: "visible" });
      await this.locators.payAndPlaceOrder.click();
    }
  
    @step('Set the payment method that is chosen')
    async selectEcapturePaymentMethod(method: string) {
      this.paymentMethod = method;
    }
 
  @step('Verify the Order Summary section in ecapture page')
  async verifyEcaptureOrderSummarySection(amount: string,expectednextChargeDate: string) {
       await expect(this.locators.nextChargeDate).toHaveText(expectednextChargeDate);
       await expect(this.locators.orderSummarySubTotal).toHaveText(amount);
  }
  
  
   @step('Apply discount in the checkout page')
  async applyDiscountCode(discountCode: string, discountMessage: string, isFreeTrial: boolean) {
    await this.locators.discountCode.click();
    await this.page.keyboard.type(discountCode, { delay: 100 });
    await this.locators.applyButton.click();
    await this.page.waitForLoadState("domcontentloaded");
    if(isFreeTrial){
      if(discountCode === "LS5"){
        await expect(this.locators.discountMessage).toHaveText(discountMessage);
        console.info(`Discount code "${discountCode}" applied successfully with message: "${discountMessage}"`);        
      }else if(discountCode === "LS30"){
        await expect(this.locators.discountMessage).toHaveText(discountMessage); 
        const subTotalPrice = await this.locators.orderSubTotal.innerText();
        const subtotalPrice = parseFloat(subTotalPrice.replace(/[^0-9.]/g, '')); 
        const discountAmount = parseFloat(((subtotalPrice * 30) / 100).toFixed(2));
        await expect(this.locators.discountPrice).toContainText(`${discountAmount}`);
        console.info(`Discount code "${discountCode}" applied successfully with message: "${discountMessage}"`);        
      }
    }
        this.discountValue = await this.locators.discountPrice.innerText();
  }
}
