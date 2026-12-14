
import { test } from "../../fixtures/fixtures";
import { oneTimePlans, OneTimeCurrencyCode } from "../../config/testConfig";

const isProd = process.env.ENV?.toUpperCase() === "PROD";

const currencyCode: OneTimeCurrencyCode = "CNY";

const currencyAddressMap: Record<string, string> = {
  CNY: "CN",
};

 test(
      `A new user is able to add OneMonth Leap space plan to cart and proceed till checkout page and can access the available payment options using CNY currency @CNY-SMOKE-UAT @CNY-REGRESSION-UAT  @CNY-SMOKE-PROD @CNY-REGRESSION-PROD`,
      async ({
        homePage,
        loginPage,
        checkoutPage,
        ecapturePage,
        testData,
      }) => {
        const price = oneTimePlans[0].price[currencyCode];
        const oneMonthPlan = oneTimePlans[0];
        const addressKey = currencyAddressMap[currencyCode];
        const address = testData.addressDetails[addressKey];

        await loginPage.open('CNY');
        await homePage.verifyloggedIn();
        await homePage[oneMonthPlan.addProduct]();

        const userName = await checkoutPage.getCustomerEmail();

        await checkoutPage.enterBillingAddress(
          address.country,
          address.streetAddress,
          address.city,
          address.zipCode,
          address.state,
        );
        await checkoutPage.clickContinueCheckout();
        await checkoutPage.verifyOrderSummarySection(price);
        await checkoutPage.clickAcceptTermsAndConditions();
        await checkoutPage.verifyTaxAmount();
        await checkoutPage.clickContinueCheckoutAfterTerms();
        await ecapturePage.verifyCnyEcapturePage("socolar.com");
        if(isProd)
          await ecapturePage.verifyCnyBreakdownEcapturePage(checkoutPage);
    });

     test(
      `A new user is able to add ThreeMonth Leap space plan to cart and proceed till checkout page and can access the available payment options using CNY currency @CNY-SMOKE-UAT @CNY-REGRESSION-UAT @CNY-SMOKE-PROD @CNY-REGRESSION-PROD`,
      async ({
        homePage,
        loginPage,
        checkoutPage,
        ecapturePage,
        testData,
      }) => {
        const price = oneTimePlans[1].price[currencyCode];
        const threeMonthPlan = oneTimePlans[1];
        const addressKey = currencyAddressMap[currencyCode];
        const address = testData.addressDetails[addressKey];
          
        await loginPage.open('CNY');
        await homePage.verifyloggedIn();
        await homePage[threeMonthPlan.addProduct]();

        const userName = await checkoutPage.getCustomerEmail();

        await checkoutPage.enterBillingAddress(
          address.country,
          address.streetAddress,
          address.city,
          address.zipCode,
          address.state,
        );
        await checkoutPage.clickContinueCheckout();
        await checkoutPage.verifyOrderSummarySection(price);
        await checkoutPage.clickAcceptTermsAndConditions();
        await checkoutPage.verifyTaxAmount();
        await checkoutPage.clickContinueCheckoutAfterTerms();
        await ecapturePage.verifyCnyEcapturePage("socolar.com");
        if(isProd)
          await ecapturePage.verifyCnyBreakdownEcapturePage(checkoutPage);
    });

     test(
      `A new user is able to add SixMonth Leap space plan to cart and proceed till checkout page and can access the available payment options using CNY currency @CNY-SMOKE-UAT @CNY-REGRESSION-UAT  @CNY-SMOKE-PROD @CNY-REGRESSION-PROD`,
      async ({
        homePage,
        loginPage,
        checkoutPage,
        ecapturePage,
        testData,
      }) => {
        const price = oneTimePlans[2].price[currencyCode];
        const sixMonthPlan = oneTimePlans[2];
        const addressKey = currencyAddressMap[currencyCode];
        const address = testData.addressDetails[addressKey];

        await loginPage.open('CNY');
        await homePage.verifyloggedIn();
        await homePage[sixMonthPlan.addProduct]();

        const userName = await checkoutPage.getCustomerEmail();

        await checkoutPage.enterBillingAddress(
          address.country,
          address.streetAddress,
          address.city,
          address.zipCode,
          address.state,
        );
        await checkoutPage.clickContinueCheckout();
        await checkoutPage.verifyOrderSummarySection(price);
        await checkoutPage.clickAcceptTermsAndConditions();
        await checkoutPage.verifyTaxAmount();
        await checkoutPage.clickContinueCheckoutAfterTerms();
        await ecapturePage.verifyCnyEcapturePage("socolar.com");
        if(isProd)
          await ecapturePage.verifyCnyBreakdownEcapturePage(checkoutPage);
    });

     test(
      `A new user is able to add TwelveMonth Leap space plan to cart and proceed till checkout page and can access the available payment options using CNY currency @CNY-SMOKE-UAT @CNY-REGRESSION-UAT  @CNY-REGRESSION-PROD`,
      async ({
        homePage,
        loginPage,
        checkoutPage,
        ecapturePage,
        testData,
      }) => {
        const price = oneTimePlans[3].price[currencyCode];
        const twelveMonthPlan = oneTimePlans[3];
        const addressKey = currencyAddressMap[currencyCode];
        const address = testData.addressDetails[addressKey];

        await loginPage.open('CNY');
        await homePage.verifyloggedIn();
        await homePage[twelveMonthPlan.addProduct]();

        const userName = await checkoutPage.getCustomerEmail();

        await checkoutPage.enterBillingAddress(
          address.country,
          address.streetAddress,
          address.city,
          address.zipCode,
          address.state,
        );
        await checkoutPage.clickContinueCheckout();
        await checkoutPage.verifyOrderSummarySection(price);
        await checkoutPage.clickAcceptTermsAndConditions();
        await checkoutPage.verifyTaxAmount();
        await checkoutPage.clickContinueCheckoutAfterTerms();
        await ecapturePage.verifyCnyEcapturePage("socolar.com");
        if(isProd)
          await ecapturePage.verifyCnyBreakdownEcapturePage(checkoutPage);
    });