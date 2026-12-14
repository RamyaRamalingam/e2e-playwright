import { test as baseTest, Page } from "@playwright/test";
import path from "path";
import { bsHarCapture } from "../../../shared/bsHooks";
import { cookieBannerHandler } from "../../../shared/utilities/dismissCookieBanner";
import { HomePage } from "../pages/action/homePage.actions";
import { LoginPage } from "../pages/action/loginPage.actions";
import { CartPage } from "../pages/action/cartPage.actions";
import { CheckoutPage } from "../pages/action/checkoutPage.actions";
import { ECapturePageActions as EcapturePage } from "@shared/pages/eCapturePage.actions";
import { SuccessPage } from "../pages/action/successPage.actions";
import { SubscriptionPage } from "../pages/action/subscriptionPage.actions";
import { OverviewPage } from "../pages/action/overviewPage.actions";
import { testData } from "../test-data/testData";


type AutoFixtures = { _harCapture: void };

export interface D2RFixtures {
  homePage: HomePage;
  loginPage: LoginPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  ecapturePage: EcapturePage;
  successPage: SuccessPage;
  subscriptionPage: SubscriptionPage;
  overviewPage: OverviewPage;
  mobileFlag: boolean;
  testData: typeof testData;
  loginDetails: {
    userName: string;
    password: string;
  };
}

export const test = baseTest.extend<D2RFixtures & AutoFixtures>({

  page: async ({ page }, use) => {
    await cookieBannerHandler(page);
    await use(page);
  },

  homePage: async ({ page }: { page: Page }, use) => {
    await use(new HomePage(page));
  },

  loginPage: async ({ page }, use) => {
  await use(new LoginPage(page));
  },

  cartPage: async ({ page }: { page: Page }, use) => {
    await use(new CartPage(page));
  },


  checkoutPage: async ({ page }: { page: Page }, use) => {
    await use(new CheckoutPage(page));
  },

  ecapturePage: async ({ page }: { page: Page }, use) => {
    await use(new EcapturePage(page));
  },

  successPage: async ({ page }: { page: Page }, use) => {
    await use(new SuccessPage(page));
  },

  subscriptionPage: async ({ page }: { page: Page }, use) => {
    await use(new SubscriptionPage(page));
  },
  overviewPage: async ({ page }: { page: Page }, use) => {
    await use(new OverviewPage(page));
  },

  mobileFlag: async ({}, use, testInfo) => {
    const mobileFlag = !!testInfo.project.name.match(/browserstack-mobile/);
    await use(mobileFlag);
  },
  testData: async ({}, use) => {
    await use(testData);
  },

  _harCapture: [async ({ page }, use, testInfo) => {
    await use();
    await bsHarCapture(page, testInfo, path.join(__dirname, "../har-urls"));
  }, { auto: true }],
});

export { expect } from "@playwright/test";
