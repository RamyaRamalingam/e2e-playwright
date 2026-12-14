import { expect, Locator, Page } from "@playwright/test";
import { CartPageLocators } from "../locator/cartPage.locator.js";
import { HomePageLocators } from "../locator/homePage.locator.js";
import { step } from "@shared/util/helper.js";

export class CartPage {
  private locators: CartPageLocators;
  private homePageLocators: HomePageLocators;
    public discountValue?: string;

  constructor(private page: Page) {
    this.locators = new CartPageLocators(page);
    this.homePageLocators = new HomePageLocators(page);
  }

  getPage() {
    return this.page;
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

   @step('Verify Free Trial Products')
  async verifyFreeTrialProducts() {
    await this.page.waitForLoadState("domcontentloaded");
    await expect(this.locators.orderSubTotal).toBeVisible();
    await this.locators.productSubtotalPrice.textContent();
  }

  @step('Verify success Message for the add To Cart')
  async verifySuccessMessage() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.successMessage.waitFor({
      state: "visible",
      timeout: 10000,
    });
    (await this.locators.successMessage.innerText()).match(
      "You added ScienceDirect AI  to your shopping cart.",
    );
  }

  @step('Verify monthlypayment exists')
  async verifyPaymentTypes() {
    await this.page.waitForLoadState("domcontentloaded");
    await expect(this.locators.yearlyPaymentRadioButton).toBeVisible();
    await this.locators.monthlyPaymentRadioButton.textContent();
  }

  @step('Click monthlypayment')
  async clickMonthlyPaymentType() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.monthlyPaymentRadioButton.click();
  }

  @step('Verify the orderSummary Amount')
  async verifyOrderSummary(amount: string) {
    await this.page.waitForLoadState("domcontentloaded");
    await expect(this.locators.orderSubTotal).toBeVisible();
    (await this.locators.grandTotal.innerText()).match(`${amount}`);
  }

  @step('Click Back Button n cartPage')
  async clickBackButtonInCartPage() {
    await this.locators.backButton.click();
  }

  @step('Click Continue Checkout')
  async clickContinueCheckout() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.dismissCookieOverlayIfPresent();
    await expect(this.locators.continueCheckoutButton).toBeVisible();
    await this.locators.continueCheckoutButton.click();
  }

  @step('Verify RemoveLink visbile in the cart page')
  async clickRemoveLink() {
    await expect(this.locators.removeProduct).toBeVisible();
  }

   @step('Click RemoveLink in the cart page')
  async clickRemoveProduct() {
    await this.page.waitForLoadState("domcontentloaded");
    const isCounterVisible = await this.safeWaitForVisibility(
      this.homePageLocators.cartCounter,
      8000,
    );
    if (isCounterVisible) {
      await this.homePageLocators.cartCounter.click();
      await this.page.waitForLoadState("domcontentloaded");
      if (await this.locators.removeProduct.isVisible()) {
        await this.locators.removeProduct.click();
      }
      await this.page.waitForLoadState("domcontentloaded");
      await this.locators.backButton.click();
    }
  }

  async safeWaitForVisibility(
    locator: Locator,
    timeout = 8000,
  ): Promise<boolean> {
    try {
      await locator.waitFor({ state: "visible", timeout });
      return true;
    } catch {
      return false;
    }
  }

   @step('Apply discount in the cart page')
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
