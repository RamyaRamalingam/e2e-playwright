import { expect, Page } from "@playwright/test";
import { LoginPageLocators } from "../../common/pages/locator/loginPageLocators";
import { HomePageLocators } from "../locator/homePage.locator";
import { generateUserName } from "../../../../shared/utilities/generateEmailAddress";
import { step } from "@shared/util/helper";

export class LoginPage {
    private locators: LoginPageLocators;
    private homePage: HomePageLocators;

  constructor(private page: Page) {
    this.locators = new LoginPageLocators(page);
      this.homePage = new HomePageLocators(page);
  }

  getPage() {
    return this.page;
  }
  
  @step('Login to the respective store')
  async open(storeCode: string = 'USD') {
   const { userName, password } = generateUserName('D2R');
   
  const storePaths: Record<string, string> = {
    GBP: '/gbp/',
    EUR: '/eur/',
    USD: '/',
    INR: '/inr/',
    CNY: '/cny/',
    JPY: '/jpy/',
  };

  const storePath = storePaths[storeCode.toUpperCase()];

  if (!storePath) {
    throw new Error(`Unsupported store code: ${storeCode}`);
  }

  // Navigate to the required store before login.
  await this.page.goto(storePath, {
    waitUntil: 'domcontentloaded',
  });
 if (storeCode === 'USD') {
    await this.page.waitForLoadState('domcontentloaded');

    await this.homePage.currencySelector.waitFor({
      state: 'visible',
    });

    await this.homePage.currencySelector.click();

    // Select USD from the currency dropdown.
    await this.homePage.currencySelectorUSD.waitFor({
      state: 'visible',
    });

    await this.homePage.currencySelectorUSD.click();

    // Wait for the USD store to load before logging in.
    await this.page.waitForLoadState('domcontentloaded');
  }

  await expect(this.homePage.signInLink).toBeVisible();
  await this.homePage.signInLink.click();

  await this.locators.idplusEmail.fill(userName);

  await expect(this.locators.continueButton).toBeEnabled();
  await this.locators.continueButton.click();

  await this.locators.givenName.fill('Test');
  await this.locators.familyName.fill('D2R');
  await this.locators.password.clear();
  await this.locators.password.fill("");
  await this.locators.password.pressSequentially(password);  

  await expect(this.locators.continueButton).toBeEnabled();
  await this.locators.continueButton.click();

  // Confirm login completed successfully.
  await expect(this.homePage.homePageInitials).toBeVisible({
    timeout: 40000,
  });

  return { userName, password };
}


@step('Signing with Existing User')
async signInWithExistingUser(storeCode: string = 'USD',
  userName: string,
  password: string,) {

  const storePaths: Record<string, string> = {
    GBP: '/gbp/',
    EUR: '/eur/',
    USD: '/',
    INR: '/inr/',
    CNY: '/cny/',
    JPY: '/jpy/',
  };

  const storePath = storePaths[storeCode.toUpperCase()];

  if (!storePath) {
    throw new Error(`Unsupported store code: ${storeCode}`);
  }

  // Navigate to the required store before login.
  await this.page.goto(storePath, {
    waitUntil: 'domcontentloaded',
  });
  if (storeCode === 'USD') {
    await this.page.waitForLoadState('domcontentloaded');

    await this.homePage.currencySelector.waitFor({
      state: 'visible',
    });

    await this.homePage.currencySelector.click();

    // Select USD from the currency dropdown.
    await this.homePage.currencySelectorUSD.waitFor({
      state: 'visible',
    });

    await this.homePage.currencySelectorUSD.click();

    // Wait for the USD store to load before logging in.
    await this.page.waitForLoadState('domcontentloaded');
  }

  await expect(this.homePage.signInLink).toBeVisible();  
  await this.homePage.signInLink.click();
  await this.locators.idplusEmail.clear();
  await this.locators.idplusEmail.fill(userName);  
  await expect(this.locators.continueButton).toBeEnabled();
  await this.locators.continueButton.click();
  await this.locators.password.fill("");
  await this.locators.password.pressSequentially(password);  
  await expect(this.locators.continueButton).toBeEnabled({ timeout: 10000 });
  await this.locators.continueButton.click();
  await expect(this.homePage.homePageInitials).toBeVisible({
  timeout: 30000,
});

}


}