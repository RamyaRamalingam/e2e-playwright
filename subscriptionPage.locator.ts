import { Locator, Page } from "@playwright/test";

export class SubscriptionPageLocators {
  readonly orderNumber: Locator;
  readonly subTotal: Locator;
  readonly discountValue: Locator;
  readonly taxValue: Locator;
  readonly grandTotal: Locator;
  readonly paymentMethod: Locator;
  readonly paymentDetails: Locator;
  readonly billingAddress: Locator;
  readonly editPaymentMethod: Locator;
  readonly editBillingAddress: Locator;
  readonly exploreScienceDirectLink: Locator;
  readonly overviewTab: Locator;
  readonly backToMySubscriptionLink: Locator;
  readonly paymentTitleInOverview: Locator;
  readonly enableAutoRenewalButton: Locator;
  readonly cancelSubscriptionButton:Locator;
  readonly cancelSubscriptionSurveyList: Locator;
  readonly yesCancelSubscriptionButton: Locator;
  readonly closeButton: Locator;
  readonly subscriptionCancelMessage: Locator;
  readonly subscriptionRenewalMessage: Locator;
  readonly yesEnableSubscriptionButton: Locator;
  readonly subscriptionSucessMessage: Locator;
  readonly activeSubscriptions: Locator;
  readonly pastSubscriptions: Locator;
  readonly exploreSubscriptionLink: Locator;
  readonly overivewTabLink: Locator;
  readonly accountDetails: Locator;
  readonly accountName: Locator;
  readonly activePlans: Locator;
  readonly accountEmail: Locator;
  readonly exploreLeapSpacePlanLink: Locator;
  readonly editPaymentLink: Locator;
  readonly editManageSubscriptionLink: Locator;
  readonly billingAddressZip: Locator;
  readonly saveBillingAddressButton: Locator;
  readonly billingAddressCountry: Locator;
  readonly billingAddressCity:Locator;
  readonly billingAddressStreet: Locator;
  readonly subscriptionBillingAddress: Locator;
  readonly editBillingFrequency: Locator;
  readonly changeBillingFrequencyYearly: Locator;
  readonly changeBillingFrequencyMonthly: Locator;
  readonly confirmFrequencyChangeButton: Locator;
  readonly frequencySwitchMessage: Locator;
  readonly pauseSubscriptionButton: Locator;
  readonly nextPaymentDate: Locator;
  readonly confirmPauseButton: Locator;
  readonly reactivationDatefield: Locator;
  readonly reactivationSuccessMessage: Locator;
  readonly reactivationClosebutton: Locator;
  readonly subscriptionPausedDate: Locator;
  readonly subscriptionDatePicker: Locator;
  readonly subscriptionCancellationSuccessMessage:Locator;

  constructor(page: Page) {
    this.orderNumber = page.locator("td.col.id");
    this.subTotal = page.locator("td.col.subtotal");
    this.discountValue = page.locator("td.col.discount");
    this.taxValue = page.locator("td.col.tax");
    this.grandTotal = page.locator("td.col.total");
    this.paymentMethod = page.locator("td.col.method");
    this.paymentDetails = page.locator(
      "[class='subscription-payment-overview']"
    );
    this.billingAddress = page.locator(
      "[class='subscription-billing-overview']"
    );
    this.editPaymentMethod = page.locator("[id='edit-payment-details']");
    this.editBillingAddress = page.locator(
      '[data-aa-region="link-to-account:subscriptions:subscription-details:billing-address"]'
    );
    this.exploreScienceDirectLink = page.locator(
      '[data-aa-name="explore scienceDirect ai"]'
    );
    this.overviewTab = page.locator(
      '[id="tab-customer_account_navigation_account_link"]'
    );
    this.backToMySubscriptionLink = page.locator(
      '[data-aa-name="back to my subscriptions"]'
    );
    this.paymentTitleInOverview = page.locator('.subscription-payment-overview span.title');
    this.cancelSubscriptionButton = page.locator('button.subscription-cancel-trigger')
    .filter({ hasText: 'Cancel subscription' });
    this.enableAutoRenewalButton = page.locator('[class="action button outline"]');
    this.cancelSubscriptionSurveyList = page.locator('.cancel-subscription-survey-item label');
    this.yesCancelSubscriptionButton = page.getByRole('button', { name: 'Cancel my subscription' })
    this.closeButton = page.getByRole('button', { name: 'Close' })
    this.subscriptionCancelMessage = page.getByRole('heading', {
      name: 'Cancellation confirmed'
    });
        this.subscriptionRenewalMessage = page.getByRole('heading', { name: 'Enable auto-renewal' });
    this.yesEnableSubscriptionButton = page.locator('aside.modal-popup._show button.action.primary');
    this.subscriptionSucessMessage = page.locator('[data-ui-id="message-success"]');
    this.subscriptionCancellationSuccessMessage = page.locator('[class="subscription-messages messages"]');
    this.activeSubscriptions = page.getByRole('heading', { name: 'Active subscriptions'});
    this.pastSubscriptions =  page.getByRole('heading', { name: 'Past subscriptions'});
    this.activePlans = page.getByRole('heading', { name: 'Active plans'});
    this.exploreSubscriptionLink = page.getByRole("link", {name: "Explore LeapSpace subscriptions"});
    this.exploreLeapSpacePlanLink = page.getByRole("link", {name: "Explore LeapSpace plans"});
    this.overivewTabLink = page.locator('[id="tab-customer_account_navigation_account_link"]')
    this.accountDetails = page.getByRole('heading', { name: 'Account details'});
    this.accountName = page.locator('span.account-name');
    this.accountEmail = page.locator('span.account-email');
    this.editPaymentLink = page.locator('[id="edit-payment-details"]');
    this.editManageSubscriptionLink = page.locator('a.subscription-edit-link');
    this.billingAddressZip = page.locator('[id="zip"]');
    this.saveBillingAddressButton = page.locator('[id="save_address"]');
    this.billingAddressCountry = page.locator('select[name="billing_address[country_id]"]');
    this.billingAddressCity = page.locator('[id="city"]');
    this.billingAddressStreet =page.locator('[id="street_1"]');
    this.subscriptionBillingAddress = page.locator("address");
    this.editBillingFrequency = page.locator('[class="action action-link subscription-edit-billing-frequency"]');
    this.changeBillingFrequencyYearly =page.locator('label.billing-frequency-card:has-text("Yearly")');
    this.changeBillingFrequencyMonthly =page.locator('label.billing-frequency-card:has-text("Monthly")');
    this.confirmFrequencyChangeButton = page.getByRole('button', { name: 'Confirm change' });
    this.frequencySwitchMessage = page.locator('[class="billing-frequency-switch-summary"]');
    this.pauseSubscriptionButton = page.locator('[data-aa-button="drs:button:pause-subscription"]');
    this.nextPaymentDate = page.locator('.next-payment-date span');
    this.confirmPauseButton = page.locator('[class="action primary js-pause-confirm"]');
    this.reactivationDatefield = page.locator('[class="js-pause-date input-text _has-datepicker"]');
    this.reactivationSuccessMessage = page.locator('[class="js-pause-success-line2"]');
    this.reactivationClosebutton = page.locator('button.action.primary');
    this.subscriptionPausedDate = page.locator('[class="js-pause-mode-content"]');
    this.subscriptionDatePicker = page.locator('[class="js-pause-date input-text _has-datepicker"]');
    }

}
