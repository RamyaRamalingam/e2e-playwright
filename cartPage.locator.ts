import { Locator, Page } from "@playwright/test";

export class CartPageLocators {
  readonly successMessage: Locator;
  readonly productTitle: Locator;
  readonly continueCheckoutButton: Locator;
  readonly removeProduct: Locator;
  readonly orderSubTotal: Locator;
  readonly todaysPaymentAmount: Locator;
  readonly discountCouponCode: Locator;
  readonly applyButton: Locator;
  readonly productSubtotalPrice: Locator;
  readonly backButton: Locator;
  readonly yearlyPaymentRadioButton: Locator;
  readonly monthlyPaymentRadioButton: Locator;
  readonly grandTotal: Locator;
  readonly discountCode: Locator;
  readonly discountMessage: Locator;
  readonly discountPrice: Locator;

  constructor(page: Page) {
    this.successMessage = page.locator(
      ".message-success.success.message, .message-error.error.message, .message-notice.notice.message"
    );
    this.productTitle = page.locator("product-item-subtitle");
    this.continueCheckoutButton = page.locator(
      '[class="action primary x-large checkout"]'
    );
    this.removeProduct = page.locator('[class="action action-delete"]');
    this.orderSubTotal = page.locator(".totals.sub>.amount .price");
    this.todaysPaymentAmount = page.locator('[class="grand totals"] td.amount');
    this.discountCouponCode = page.locator('[id="coupon_code"]');
    this.applyButton = page.locator('[class="action apply tertiary"]');
    this.productSubtotalPrice = page.locator('[class="subtotal__price"]');
    this.backButton = page.locator('[data-aa-name="back"]');
    this.yearlyPaymentRadioButton = page.locator('[data-frequency-unit="12"]');
    this.monthlyPaymentRadioButton = page.locator('[data-frequency-unit="1"]');
    this.grandTotal = page.locator("tr.grand.totals>.amount");
    this.discountCode = page.locator('#coupon_code'); 
    this.discountMessage = page.locator('tr[class="totals discount discount-message"] th');
    this.discountPrice = page.locator('tr[class="totals discount"] span[class="price"]');
  }
}
