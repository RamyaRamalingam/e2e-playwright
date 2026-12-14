import { Locator, Page } from "@playwright/test";

export class HomePageLocators {
  readonly signInLink: Locator;
  readonly cartIcon: Locator;
  readonly helpLink: Locator;
  readonly scienceDirectLogo: Locator;
  readonly monthlyButton: Locator;
  readonly yearlySubscribeButton: Locator;
  readonly freeTrialButton: Locator;
  readonly askScienceDirectTab: Locator;
  readonly scienceDirectLink: Locator;
  readonly compareExperimentsTab: Locator;
  readonly readingAssistantTab: Locator;
  readonly researchIntegrityTab: Locator;
  readonly scienceDirectAiTabvideo: Locator;
  readonly homePageInitials: Locator;
  readonly manageAISubscriptionLink: Locator;
  readonly signoutLink: Locator;
  readonly getInTouchLink: Locator;
  readonly compareExperimentsTabvideo: Locator;
  readonly readingAssistantTabvideo: Locator;
  readonly researchIntegrityTabvideo: Locator;
  readonly customerTestimonalSection: Locator;
  readonly customerTestimonalTitle: Locator;
  readonly visitSupportCentreLink: Locator;
  readonly chooseYourPlanButton: Locator;
  readonly termsAndConditionsLink: Locator;
  readonly privacyPolicyLink: Locator;
  readonly AccessibilityLink: Locator;
  readonly cookieSettingsButton: Locator;
  readonly confirmMychoicesButton: Locator;
  readonly emptyCartMessage: Locator;
  readonly cartCounter: Locator;
  readonly currencySelector: Locator;
  readonly currencySelectorGBP: Locator;
  readonly currencySelectorEUR: Locator;
  readonly currencySelectorUSD: Locator;
  readonly currencySelectorINR: Locator;
  readonly currencySelectorCNY: Locator;
  readonly currencySelectorJPY: Locator;
  readonly unlockSubscribeButton: Locator;
  readonly annualPaymentButton: Locator;
  readonly oneMonthPayment: Locator;
  readonly threeMonthsPayment: Locator;
  readonly sixMonthsPayment: Locator;
  readonly twelveMonthsPayment: Locator;
  readonly pricingCardPrice: Locator;
  readonly pricingCardMonthlyPrice: Locator;
  readonly yearlyButton: Locator;
  readonly pricingCardBilledAs: Locator;

  constructor(page: Page) {
    this.signInLink = page.getByRole("link", { name: "Sign In" });
    this.cartIcon = page.locator("a.action.showcart").first();
    this.helpLink = page.getByRole("link", { name: "Help" });
    this.scienceDirectLogo = page.locator("[data-aa-name='LeapSpace']");
    this.scienceDirectLink = page.locator(
      'div.panel.header [class="science-direct-link"]',
    );

    this.monthlyButton = page.getByRole('radio', { name: 'Monthly' });
    this.yearlyButton = page.getByRole('radio', { name: 'Yearly' });
    this.unlockSubscribeButton = page.locator(
      '[aria-describedby="subscription-options__item-description-0"],button[aria-label*="Subscribe for month now"]',
    );
    this.annualPaymentButton = page.getByRole('radio', { name: 'Annual' });
    this.yearlySubscribeButton = page.locator(
      '[aria-describedby="subscription-options__item-description-0"]',
    );
    this.freeTrialButton = page.locator(
      '[aria-describedby="subscription-options__item-description-trial"],button[aria-label*="free"]',
    );
    this.askScienceDirectTab = page.locator("span.tab-title", {
      hasText: "Ask ScienceDirect AI",
    });

    this.compareExperimentsTab = page.locator("span.tab-title", {
      hasText: "Compare Experiments",
    });
    this.readingAssistantTab = page.locator("span.tab-title", {
      hasText: "Reading Assistant",
    });
    this.researchIntegrityTab = page.locator("span.tab-title", {
      hasText: "Research Integrity",
    });
    this.scienceDirectAiTabvideo = page.locator(
      'video[data-video-name="ScienceDirect AI Transformative Search"]',
    );
    this.compareExperimentsTabvideo = page.locator(
      'video[data-video-name="Comparing Experiments"]',
    );
    this.readingAssistantTabvideo = page.locator(
      'video[data-video-name="Reading Assistant"]',
    );
    this.researchIntegrityTabvideo = page.locator(
      'video[data-video-name="Research Integrity"]',
    );
    this.homePageInitials = page.locator(
    "header.page-header li.greet.welcome a.logged-in"
    );
    this.manageAISubscriptionLink = page.locator(
      'div.panel.wrapper [data-aa-region="link-to-account:subscriptions"]',
    );
    this.signoutLink = page.locator(
      'li.logout-link a[href*="/idplus-customer/logout/"]:visible'
    );
    this.getInTouchLink = page.locator('[data-aa-name="Get in touch"]');
    this.customerTestimonalSection = page.locator(
      "div.customer-testimonials__inner",
    );
    this.customerTestimonalTitle = page.locator(
      'div.customer-testimonials__inner [class="customer-testimonials__title"]',
    );
    this.visitSupportCentreLink = page.locator(
      '[data-aa-name="Visit ScienceDirect Support Centre"]',
    );
    this.chooseYourPlanButton = page.locator(
      "button.pagebuilder-banner-button",
      { hasText: "See plans" },
    );
    this.termsAndConditionsLink = page.locator(
      '[title="Terms and conditions"]',
    );
    this.privacyPolicyLink = page.locator(
      '[class="footer-wrapper"] [title="Privacy Policy"]',
    );
    this.AccessibilityLink = page.locator('[title="Accessibility"]');
    this.cookieSettingsButton = page.locator('[id="ot-sdk-btn"]');
    this.confirmMychoicesButton = page.locator(
      '[class="save-preference-btn-handler onetrust-close-btn-handler"]',
    );
    this.emptyCartMessage = page.locator(
      '[class="page-header"] [class="minicart-message header-dropdown"]',
    );
    this.cartCounter = page.locator(
      '[class="panel header"] span.counter-number',
    );
    this.currencySelector = page.locator(
      '[class="panel header"] [class="currency-dropdown-selected"]',
    );
    this.currencySelectorGBP = page.locator(
      '[class="panel wrapper"] [class="currency-dropdown-options"] [title="Researcher UK Website"]',
    );
    this.currencySelectorEUR = page.locator(
      '[class="panel wrapper"] [class="currency-dropdown-options"] [title="Researcher EUR Website"]',
    );
    this.currencySelectorUSD = page.locator(
      '[class="panel wrapper"] [class="currency-dropdown-options"] [title="Researcher Website"]',
    );
    this.currencySelectorINR = page.locator(
      '[class="panel wrapper"] [class="currency-dropdown-options"] [title="Researcher INR Website"]',
    );
     this.currencySelectorCNY = page.locator(
      '[class="panel wrapper"] [class="currency-dropdown-options"] [title="Researcher CNY Website"]',
    );
    this.currencySelectorJPY = page.locator(
      '[class="panel wrapper"] [class="currency-dropdown-options"] [title="Researcher JPY Website"]',
    );
   this.oneMonthPayment = page.getByRole('radio', { name: '1 month', exact: false });
   this.threeMonthsPayment = page.getByRole('radio', { name: '3 months', exact: false });
   this.sixMonthsPayment = page.getByRole('radio', { name: '6 months', exact: false });
   this.twelveMonthsPayment = page.getByRole('radio', { name: '12 months', exact: false });;
   this.pricingCardPrice = page
  .locator(".subscription-options__item")
  .nth(1)
  .locator(".subscription-options__item-duration-description");
   this.pricingCardMonthlyPrice = page.locator("li.subscription-options__item")
   .nth(1).locator(".subscription-options__item-price");
   this.pricingCardBilledAs = page.locator("li.subscription-options__item")
  .nth(1)
  .locator(".subscription-options__item-duration-description");
  }
}
