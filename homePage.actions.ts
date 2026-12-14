import { expect, Page } from "@playwright/test";
import { HomePageLocators } from "../locator/homePage.locator";
import { CartPageLocators } from "../locator/cartPage.locator";
import { CartPage } from "./cartPage.actions";
import { step } from "@shared/util/helper";

export class HomePage {
  private locators: HomePageLocators;
  private cartPage: CartPageLocators;
  private cartPageInstance: CartPage;

  constructor(private page: Page) {
    this.locators = new HomePageLocators(page);
    this.cartPage = new CartPageLocators(page);
    this.cartPageInstance = new CartPage(page);
  }

  getPage() {
    return this.page;
  }
  
  @step('Navigate to home page')
  async open(url = "/") {
    await this.page.goto(url, {
      waitUntil: "domcontentloaded",
    });
  }

   @step('Verify the home page Initials')
  async verifyloggedIn() {
    await this.locators.homePageInitials.waitFor({
      state: "visible"});
    await expect(this.locators.homePageInitials).toBeVisible();
  }

   @step('Verify the home page header links')
  async verifyHomePageHeader() {
    await expect(this.locators.scienceDirectLogo).toBeVisible();
    await expect(this.locators.scienceDirectLink).toBeVisible();
    await expect(this.locators.helpLink).toBeVisible();
  }

   @step('Verify the subscription products')
  async verifySubscriptionProducts() {
    await expect(this.locators.freeTrialButton.first()).toBeVisible();
    await expect(this.locators.monthlyButton.first()).toBeVisible();
    await expect(this.locators.annualPaymentButton.first()).toBeVisible();
  }

   @step('Verify the myAccount manage subscription signout link display')
  async verifyMyAccountLinks() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.homePageInitials.waitFor({
      state: "visible"});
    await this.locators.homePageInitials.hover();
    await expect(this.locators.manageAISubscriptionLink).toBeVisible();
    await expect(this.locators.signoutLink).toBeVisible();
  }

  @step('Click the manage subscription link on home page')
  async clickMyAccount() {
    await this.page.waitForLoadState("domcontentloaded");
    await expect(this.locators.homePageInitials).toBeVisible({ timeout: 30000 });
    await this.locators.homePageInitials.click();
    await this.locators.manageAISubscriptionLink.click();
  }
  
   @step('Click signout in home page')
  async clickSignout() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.homePageInitials.click();
    await this.locators.signoutLink.click();
    await expect(this.locators.signInLink).toBeVisible({ timeout: 30000 });
  }

  @step('Verify science Direct Link redirection')
  async verifyScienceDirectLinkRedirection() {
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent("page"),
      this.locators.scienceDirectLink.click(),
    ]);
    await this.page.waitForLoadState("domcontentloaded");
    await newPage.waitForURL(/^https:\/\/www\.sciencedirect\.com(.*)$/, {
      timeout: 10000,
    });
    await expect(newPage).toHaveURL(/^https:\/\/www\.sciencedirect\.com(.*)$/);
    await newPage.close();
  }

   @step('Verify Help Link redirection')
  async verifyHelpLinkRedirection() {
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent("page"),
      this.locators.helpLink.click(),
    ]);

    await newPage.waitForLoadState();

    await expect(newPage).toHaveURL(
      /^https:\/\/www\.elsevier\.support\/leapspace\/?$/,
    );

    await newPage.close();
  }

   @step('Verify Get In Touch redirection')
  async verifyGetInTouchLinkRedirection() {
    await this.page.waitForLoadState("domcontentloaded");
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent("page"),
      this.locators.getInTouchLink.click(),
    ]);

    await this.page.waitForLoadState("domcontentloaded");
    await newPage.waitForURL(
      /^https:\/\/(?:www\.)?elsevier\.com\/products\/leapspace\/?$/,
      {
        timeout: 10000,
      },
    );
    await expect(newPage).toHaveURL(
      /^https:\/\/(?:www\.)?elsevier\.com\/products\/leapspace\/?$/,
    );
    await newPage.close();
  }

   @step('Verify the benefits tab section')
  async verifyBenefitTabSection() {
    await expect(this.locators.askScienceDirectTab).toBeVisible();
    await this.locators.askScienceDirectTab.click();
    await expect(this.locators.scienceDirectAiTabvideo).toBeVisible();
    await this.locators.compareExperimentsTab.click();
    await expect(this.locators.compareExperimentsTabvideo).toBeVisible();
    await this.locators.readingAssistantTab.click();
    await expect(this.locators.readingAssistantTabvideo).toBeVisible();
    await this.locators.researchIntegrityTab.click();
    await expect(this.locators.researchIntegrityTabvideo).toBeVisible();
  }

   @step('Verify the support center redirection Link')
  async verifyVisitSupportCentreLinkRedirection() {
    await this.page.waitForLoadState("domcontentloaded");
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent("page"),
      this.locators.visitSupportCentreLink.click(),
    ]);
    await newPage.waitForLoadState("networkidle", { timeout: 30000 });
    await newPage.waitForURL(/supporthub\/sciencedirect/i, { timeout: 30000 });
    await expect(newPage).toHaveURL(/supporthub\/sciencedirect/i);
    await newPage.close();
  }

 @step('Verify choose your plan exist')
  async verifyChooseYourPlanButton() {
    await expect(this.locators.chooseYourPlanButton).toBeVisible();
  }

   @step('Verify Terms and conditions redirection Link')
  async verifyTermsAndConditionsLinkRedirection() {
    await this.page.waitForLoadState("domcontentloaded");
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent("page"),
      this.locators.termsAndConditionsLink.click(),
    ]);
    await newPage.waitForLoadState("networkidle", { timeout: 30000 });
    await newPage.waitForURL(/website-terms-and-conditions.*/, {
      timeout: 10000,
    });
    await expect(newPage).toHaveURL(/.*website-terms-and-conditions.*/);
    await newPage.close();
  }

   @step('Verify Privacy policy redirection')
  async verifyPrivacyPolicyLinkRedirection() {
    await this.page.waitForLoadState("domcontentloaded");
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent("page"),
      this.locators.privacyPolicyLink.click(),
    ]);
    await this.page.waitForLoadState("domcontentloaded");
    await newPage.waitForURL(/privacy-policy.*/, { timeout: 10000 });
    await expect(newPage).toHaveURL(/.*privacy-policy.*/);
    await newPage.close();
  }

   @step('Verify accessibility Link redirection')
  async verifyAccessibilityLinkRedirection() {
    await this.page.waitForLoadState("domcontentloaded");
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent("page"),
      this.locators.AccessibilityLink.click(),
    ]);
    await this.page.waitForLoadState("domcontentloaded");
    await newPage.waitForURL(/accessibility.*/, { timeout: 10000 });
    await expect(newPage).toHaveURL(/.*accessibility.*/);
    await newPage.close();
  }


   @step('click add the Free trial')
  async addFreeTrialProduct() {
    await this.locators.freeTrialButton.first().waitFor({
      state: "visible",
      timeout: 30000,
    });
    await this.locators.freeTrialButton.first().click();
  }

   @step('Click Monthly product')
  async addMonthlyProduct() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.monthlyButton.click();
    await this.locators.unlockSubscribeButton.click();
  }

  @step('Click Yearly product')
  async addYearlyProduct() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.yearlyButton.click(); 
    await this.locators.unlockSubscribeButton.click();
  }
 
   @step('Verify the cart count')
  async verifyCartCount() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.cartCounter.waitFor({ state: "visible" });
    const cartCount = (await this.locators.cartCounter.innerText()).trim();
    await expect(cartCount).toBe("1");
  }
 
  @step('Click Cart Icon')
  async clickCartIcon() {
    await this.locators.cartIcon.waitFor({ state: "visible" });
    await this.locators.cartIcon.click();
  }

  @step('Click Sign In Link')
  async clickSignInLink() {
    await this.page.waitForLoadState("domcontentloaded");
    if (await this.locators.signInLink.isVisible())
      await this.locators.signInLink.click();
  }

  @step('Select the currency dode on the home page')
  async selectCurrency(currency: string, credentials?: { userName: string; password: string }) {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.currencySelector.waitFor({ state: "visible" });
    await this.locators.currencySelector.click();

  switch (currency) {
    case "GBP":
      await this.locators.currencySelectorGBP.waitFor({ state: "visible" });
      await this.locators.currencySelectorGBP.click();
      break;
    case "EUR":
      await this.locators.currencySelectorEUR.waitFor({ state: "visible" });
      await this.locators.currencySelectorEUR.click();
      break;
    case "USD":
      await this.locators.currencySelectorUSD.waitFor({ state: "visible" });
      await this.locators.currencySelectorUSD.click();
      break;
      case "INR":
      await this.locators.currencySelectorINR.waitFor({ state: "visible" });
      await this.locators.currencySelectorINR.click();
      break;
     case "CNY":
      await this.locators.currencySelectorCNY.waitFor({ state: "visible" });
      await this.locators.currencySelectorCNY.click();
      break;
     case "JPY":
      await this.locators.currencySelectorJPY.waitFor({ state: "visible" });
      await this.locators.currencySelectorJPY.click();
      break;
    default:
      await this.locators.currencySelectorUSD.waitFor({ state: "visible" });
      await this.locators.currencySelectorUSD.click();
  }
   
  await this.page.waitForLoadState("domcontentloaded");
  await this.page.reload({ waitUntil: "domcontentloaded" });
// Check whether My Account initials are visible
const stillLoggedIn = await this.locators.homePageInitials
  .isVisible()
  .catch(() => false);

if (!stillLoggedIn) {
  const signInVisible = await this.locators.signInLink
    .isVisible()
    .catch(() => false);

  if (signInVisible) {
    await this.locators.signInLink.click();
  }

  await this.locators.homePageInitials.waitFor({
    state: "visible",
    timeout: 30000,
  });
 }
}


  @step('Verify the subscription error message for adding a product multiple times')
  async verifySubscriptionErrorMessage() {
    await this.cartPage.successMessage.waitFor({
      state: "visible",
      timeout: 8000,
    });
    if (
      (await this.cartPage.successMessage.innerText()).match(
        "You cannot add more than one subscription product of the same package to your cart.",
      )
    ) {
      this.cartPageInstance.clickRemoveProduct();
    }
  }

  @step('Click add one Month product')
  async addOneMonthProduct() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.oneMonthPayment.click();
    await this.locators.unlockSubscribeButton.click();
  }
  
  @step('Click add THree Month product')
   async addThreeMonthsProduct() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.threeMonthsPayment.click();
    await this.locators.unlockSubscribeButton.click();
   }

    @step('Click add Six Month product')
   async addSixMonthsProduct() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.sixMonthsPayment.click();
    await this.locators.unlockSubscribeButton.click();
  }

   @step('Click add Twelve Month product')
  async addTwelveMonthsProduct() {
    await this.page.waitForLoadState("domcontentloaded");
    await this.locators.twelveMonthsPayment.click();
    await this.locators.unlockSubscribeButton.click();
    
  }
  
   @step('Verify the Product price')
  async verifySubscriptionPricingCards(prices: string[]) {
  const [threeMonthPrice,monthlyPrice, annualPrice ] = prices;

  const getPaidPrice = async () =>
  (await this.locators.pricingCardPrice.textContent())
    ?.split(" billed")[0]
    .trim();

  await this.locators.monthlyButton.click();
  await expect(this.locators.pricingCardMonthlyPrice).toContainText(monthlyPrice.replace(".00", ""));

  await this.locators.yearlyButton.click(); 
  await expect(await getPaidPrice()).toMatch(annualPrice.replace(".00", ""));

  await this.locators.threeMonthsPayment.click();
  await expect(await getPaidPrice()).toMatch(threeMonthPrice.replace(".00", ""));
}

 @step('Verify one time plan pricing cards')
async verifyOneTimePlanPricingCards(prices: string[],storeCode: string) {
  const [oneMonthPrice,threeMonthPrice,sixMonthPrice,twelveMonthPrice] = prices;
 const getPaidPrice = async () => {
    if (storeCode === "INR") {
      const billedText = await this.locators.pricingCardBilledAs.textContent();
      return billedText?.match(/US\s*\$[\d,]+/i)?.[0];
    }
    return (await this.locators.pricingCardMonthlyPrice.textContent())
      ?.split(" billed")[0]
      .trim()
      .replace(/,/g, "");
  };
  await this.locators.oneMonthPayment.check();
  await expect(await getPaidPrice()).toMatch(oneMonthPrice.replace(".00", ""));

  await this.locators.threeMonthsPayment.click(); 
  
  await expect(await getPaidPrice()).toMatch(threeMonthPrice.replace(".00", ""));

  await this.locators.sixMonthsPayment.check();
  await expect(await getPaidPrice()).toMatch(sixMonthPrice.replace(".00", ""));

  await this.locators.twelveMonthsPayment.check();
  await expect(await getPaidPrice()).toMatch(twelveMonthPrice.replace(".00", ""));
}
}
