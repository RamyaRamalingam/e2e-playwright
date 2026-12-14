import { Locator, Page } from "@playwright/test";

export class CheckoutPageLocators {
  readonly customerEmail: Locator;
  readonly billingAddressCountry: Locator;
  readonly billingAddressState: Locator;
  readonly billingAddressCity: Locator;
  readonly billingAddressStreet: Locator;
  readonly applyButton: Locator;
  readonly orderSubTotal: Locator;
  readonly discountCode: Locator;
  readonly continueToCheckoutButton: Locator;
  readonly billingAddressZipCode: Locator;
  readonly reviewAndPayButton: Locator;
  readonly acceptTermsAndConditions: Locator;
  readonly taxValue: Locator;
  readonly discountValue: Locator;
  readonly grandTotal: Locator;
  readonly continueCheckoutAfterTermsButton: Locator;
  readonly serviceFee: Locator;

  readonly creditCardButton: Locator;
  readonly orderTotal: Locator;
  readonly orderSummarySubTotal: Locator;
  readonly todaysPayment: Locator;
  readonly priceExcludingTax: Locator;
  readonly ecapturetaxValue: Locator;
  readonly ecaptureserviceFee: Locator;
  readonly totalOrderAmount: Locator;
  readonly paypal: Locator;
  readonly paypalEmail: string;
  readonly paypalNextButton: string;
  readonly paypalPassword: string;
  readonly paypalLoginButton: string;
  readonly paypalConsentButton: string;
  readonly paypalFrameButton: Locator;
  readonly nextChargeDate: Locator;

  readonly todaysPaymentAmount: Locator;
  readonly discountCouponCode: Locator;
  readonly productSubtotalPrice: Locator;
  readonly discountMessage: Locator;
  readonly discountPrice: Locator;
  readonly txtFieldCardNumber: Locator;
  readonly txtFieldExpiryDate: Locator;
  readonly txtFieldCVV: Locator;
  readonly txtFieldCardHolderName: Locator;
  readonly payAndPlaceOrder: Locator;
  
  constructor(page: Page) {
    this.customerEmail = page.locator("p.customer-details__email");
    this.billingAddressCountry = page.locator(
      'div[name="billingAddressshared.country_id"] select[name="country_id"]'
    );
    this.billingAddressState = page.locator(
      'div[name="billingAddressshared.region_id"] select[name="region_id"]'
    );
    this.billingAddressCity = page.locator(
      '[name="billingAddressshared.city"] input[name="city"]'
    );
    this.billingAddressStreet = page.locator(
      '[name="billingAddressshared.street.0"] input[name="street[0]"]'
    );
    this.billingAddressZipCode = page.locator(
      '[name="billingAddressshared.postcode"] input[name="postcode"]'
    );

    this.applyButton = page.locator('[class="action tertiary action-apply"]');
    this.orderSubTotal = page.locator(".totals.sub>.amount .price");
    this.discountCode = page.locator('[id="discount-code"]');
    this.discountValue = page.locator('tr.totals.discount span.price');
    this.reviewAndPayButton = page.locator(
      '[data-aa-name="Continue to checkout"]'
    );
    this.acceptTermsAndConditions = page.locator(
      '[class="checkout-agreement field choice required"]'
    );
    this.continueCheckoutAfterTermsButton = page.locator(
      '[class="action primary large checkout review-save"]'
    );
    this.taxValue = page.locator(
   'tr.customfee span.price[data-th="Tax"]'
   );
    this.grandTotal = page.locator("tr.grand.totals td.amount .price");
    this.serviceFee = page.locator("tr.totals.service-fee.excl");
    this.continueToCheckoutButton = page.locator(
      '[data-aa-name="Continue to checkout"]'
    );

     this.orderTotal = page
      .locator("p.order-summary__list__list-item__title")
      .nth(6);
    this.todaysPayment = page
      .locator("p.order-summary__list__list-item__title")
      .nth(4);
    this.orderSummarySubTotal = page
      .locator("p.order-summary__list__list-item__title")
      .nth(2);
       this.creditCardButton = page
      .frameLocator('iframe[data-role="ecapture-payment-iframe"]')
      .locator('.adyen-checkout__payment-method--credit');
    
    const rows = page.locator('.payment-table .layui-table tbody tr.table-Body');
    this.priceExcludingTax = rows.nth(0).locator('td').nth(1); 
    this.ecapturetaxValue          = rows.nth(1).locator('td').nth(1); 
    this.ecaptureserviceFee        = rows.nth(2).locator('td').nth(1); 
    this.totalOrderAmount  = rows.nth(3).locator('td').nth(1);
    this.paypal = page.frameLocator('iframe[data-role="ecapture-payment-iframe"]')
    .locator('button[id*="button-paypal"]');
    this.paypalFrameButton = page
    .frameLocator('iframe[data-role="ecapture-payment-iframe"]')
   .frameLocator(
    '.adyen-checkout__paypal__button iframe[title="PayPal-paypal"].prerender-frame'
    )
   .locator('div[role="link"][data-funding-source="paypal"]');
    this.paypalEmail = 'input#email';
    this.paypalNextButton = 'button#btnNext, button:has-text("Next")';;
    this.paypalPassword = 'input#password';
    this.paypalLoginButton = '#btnLogin';
    this.paypalConsentButton = 'button#consentButton';   
    this.nextChargeDate = page.locator('.order-summary__list__list-item__title').last();
    this.todaysPaymentAmount = page.locator('[class="grand totals"] td.amount');
    this.discountCouponCode = page.locator('[id="coupon_code"]');
    this.productSubtotalPrice = page.locator('[class="subtotal__price"]');
    this.discountMessage = page.locator('tr[class="totals discount discount-message"] th');
    this.discountPrice = page.locator('tr[class="totals discount"] span[class="price"]');
     this.txtFieldCardNumber = page
    .frameLocator('iframe[data-role="ecapture-payment-iframe"]')
    .frameLocator('iframe[title="Card number"]')
    .locator('[data-fieldtype="encryptedCardNumber"]');
  
    this.txtFieldExpiryDate = page
    .frameLocator('iframe[data-role="ecapture-payment-iframe"]')
    .frameLocator('iframe[title="Expiry date"]')
    .locator('[data-fieldtype="encryptedExpiryDate"]');

    this.txtFieldCVV = page
    .frameLocator('iframe[data-role="ecapture-payment-iframe"]')
    .frameLocator('iframe[title="Security code"]')
    .locator('[data-fieldtype="encryptedSecurityCode"]');
   
    this.txtFieldCardHolderName = page
     .frameLocator('iframe[data-role="ecapture-payment-iframe"]')
    .locator('input[name="holderName"]');
    this.payAndPlaceOrder =page
    .frameLocator('iframe[data-role="ecapture-payment-iframe"]')
    .locator('button.adyen-checkout__button--pay');
  }
}
