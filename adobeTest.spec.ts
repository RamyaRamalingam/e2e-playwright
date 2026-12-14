
import path from "path";
import { test } from "../../fixtures/fixtures";

import { getAdobeHarFiles, validateAdobeHarFile } from "@shared/utilities/adobeValidation";

//the below tests are to check the adobe calls for add to cart when run on browserstack

test.describe.configure({ mode: "serial" });

  test("Capture the yearly checkout adobe tags for USD @USD-ADOBE-PROD", async ({
    page,
    homePage,
    loginPage,
    testData,
  }) => {
     await loginPage.signInWithExistingUser('USD',
        testData.prodAccounts.USD.userName,
        testData.prodAccounts.USD.password,
        );
  
    await page.context().storageState({
      path: path.resolve(__dirname, "../../../.auth/adobeLoginD2r.json"),
    });
    await homePage.addYearlyProduct();
    await page.waitForLoadState("networkidle"); 
    await homePage.getPage().waitForTimeout(4000);
  });

test.describe("Validating captured the adobe tags @USD-ADOBEVALIDATION-PROD", () => {
  const harFiles = getAdobeHarFiles("d2r");

  for (const { configFile, harFile } of harFiles) {
    test(`Validate ${configFile}`, async () => {
      await validateAdobeHarFile("d2r", configFile, harFile);
    });
  }
});