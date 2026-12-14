
import { test } from "../../fixtures/fixtures";
import { oneTimePlans, OneTimeCurrencyCode } from "../../config/testConfig";
import * as emailValidation from "../../../../shared/utilities/emailValidation";
import { gmailCredentialsB2B } from "../../../iop/test-data/testData";
import { orrValidationD2R } from "../../../../shared/utilities/orrValidation";
import { Amex, Discover, Mastercard, Visa } from "../../test-data/testData";

const env = process.env.ENV?.toUpperCase();
const testSet = process.env.TESTSET?.toLowerCase();

const isUAT = env === "UAT";
const isRegression = testSet === "regression";

const currencyCode: OneTimeCurrencyCode = "INR";

const currencyAddressMap: Record<string, string> = {
  INR: "IN",
};

 test(
      `A new user is able to add OneMonth Leap space plan to cart and proceed till checkout page and can access the available payment options using INR currency @INR-SMOKE-UAT @INR-REGRESSION-UAT @INR-SMOKE-PROD @INR-REGRESSION-PROD`,
      async ({
        homePage,
        loginPage,
        checkoutPage,
        ecapturePage,
        successPage,
        subscriptionPage,
        testData,
      }) => {
        const price = oneTimePlans[0].price[currencyCode];
        const oneMonthPlan = oneTimePlans[0];
        const addressKey = currencyAddressMap[currencyCode];
        const address = testData.addressDetails[addressKey];
          
        await loginPage.open('INR');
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
        await checkoutPage.verifyOrderSummarySection(price);
        await checkoutPage.clickAcceptTermsAndConditions();
        await checkoutPage.clickReviewAndPay();
        await checkoutPage.verifyEcaptureSection();
                if (isUAT) {
                  await ecapturePage.selectEcapturePaymentMethod("Credit card");
                  await ecapturePage.fillPaymentDetailsInEPay(Visa);
                  await ecapturePage.payAndPlaceOrderInEPay();
                  await successPage.verifySuccessPageRedirection("/onepage/success/");
                  await successPage.verifyOrderSuccessMessage();
                  await successPage.verifyScienceDirectLogOnButton();
                  await successPage.getSubscriptionId('INR');
                  await successPage.clickManageSubscription();
                  if (isRegression) {
                    await emailValidation.verifyOrderConfirmationMailD2r({
                      successPage,
                      checkoutPage,
                      emailSubject: oneMonthPlan.emailSubject,
                      credentials: gmailCredentialsB2B,
                    });                    
                    await orrValidationD2R({
                      checkoutPage,
                      subscriptionPage,
                      userName,
                      testData,
                      countryCode: 'USD',
                    });
                  }
                }
              }
            );
             
     test(
      `A new user is able to add ThreeMonth Leap space plan to cart and proceed till checkout page and can access the available payment options using INR currency @INR-SMOKE-UAT @INR-REGRESSION-UAT @INR-SMOKE-PROD @INR-REGRESSION-PROD`,
      async ({
        homePage,
        loginPage,
        checkoutPage,
        subscriptionPage,
        ecapturePage,
        successPage,
        testData,
      }) => {
        const price = oneTimePlans[1].price[currencyCode];
        const threeMonthPlan = oneTimePlans[1];
        const addressKey = currencyAddressMap[currencyCode];
        const address = testData.addressDetails[addressKey];

        await loginPage.open('INR');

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
        await checkoutPage.verifyOrderSummarySection(price);
        await checkoutPage.clickAcceptTermsAndConditions();
        await checkoutPage.clickReviewAndPay();
        await checkoutPage.verifyEcaptureSection();
        if (isUAT) {
            await ecapturePage.selectEcapturePaymentMethod("Credit card");
            await ecapturePage.fillPaymentDetailsInEPay(Mastercard);
            await ecapturePage.payAndPlaceOrderInEPay();
            await successPage.verifySuccessPageRedirection("/onepage/success/");
            await successPage.verifyOrderSuccessMessage();
            await successPage.verifyScienceDirectLogOnButton();
            await successPage.getSubscriptionId('INR');
            await successPage.clickManageSubscription();
            if (isRegression) {
            await emailValidation.verifyOrderConfirmationMailD2r({
                successPage,
                checkoutPage,
                emailSubject: threeMonthPlan.emailSubject,
                credentials: gmailCredentialsB2B,
            });
            await orrValidationD2R({
                checkoutPage,
                subscriptionPage,
                userName,
                testData,
                countryCode: 'USD',
            });
            }
        }
        }
    );
        

     test(
      `A new user is able to add SixMonth Leap space plan to cart and proceed till checkout page and can access the available payment options using INR currency @INR-SMOKE-UAT @INR-REGRESSION-UAT @INR-SMOKE-PROD @INR-REGRESSION-PROD`,
      async ({
        homePage,
       loginPage,
        subscriptionPage,
        checkoutPage,
        ecapturePage,
        successPage,
        testData,
      }) => {
        const price = oneTimePlans[2].price[currencyCode];
        const sixMonthPlan = oneTimePlans[2];
        const addressKey = currencyAddressMap[currencyCode];
        const address = testData.addressDetails[addressKey];

        await loginPage.open('INR');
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
        await checkoutPage.verifyOrderSummarySection(price);
        await checkoutPage.clickAcceptTermsAndConditions();
        await checkoutPage.clickReviewAndPay();
        await checkoutPage.verifyEcaptureSection();
                if (isUAT) {
                  await ecapturePage.selectEcapturePaymentMethod("Credit card");
                  await ecapturePage.fillPaymentDetailsInEPay(Amex);
                  await ecapturePage.payAndPlaceOrderInEPay();
                  await successPage.verifySuccessPageRedirection("/onepage/success/");
                  await successPage.verifyOrderSuccessMessage();
                  await successPage.verifyScienceDirectLogOnButton();
                  await successPage.getSubscriptionId('INR');
                  await successPage.clickManageSubscription();
                  if (isRegression) {
                    await emailValidation.verifyOrderConfirmationMailD2r({
                      successPage,
                      checkoutPage,
                      emailSubject: sixMonthPlan.emailSubject,
                      credentials: gmailCredentialsB2B,
                    });                    
                    await orrValidationD2R({
                      checkoutPage,
                      subscriptionPage,
                      userName,
                      testData,
                      countryCode: 'USD',
                    });
                  }
                }
              }
            );
             

     test(
      `A new user is able to add TwelveMonth Leap space plan to cart and proceed till checkout page and can access the available payment options using INR currency @INR-SMOKE-UAT @INR-REGRESSION-UAT @INR-SMOKE-PROD @INR-REGRESSION-PROD`,
      async ({
        homePage,
        loginPage,
        successPage,
        checkoutPage,
        ecapturePage,
        subscriptionPage,
        testData,
      }) => {
        const price = oneTimePlans[3].price[currencyCode];
        const twelveMonthPlan = oneTimePlans[3];
        const addressKey = currencyAddressMap[currencyCode];
        const address = testData.addressDetails[addressKey];

        await loginPage.open('INR');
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
        await checkoutPage.verifyOrderSummarySection(price);
        await checkoutPage.clickAcceptTermsAndConditions();
        await checkoutPage.clickReviewAndPay();
        await checkoutPage.verifyEcaptureSection();
                if (isUAT) {
                  await ecapturePage.selectEcapturePaymentMethod("Credit card");
                  await ecapturePage.fillPaymentDetailsInEPay(Discover);
                  await ecapturePage.payAndPlaceOrderInEPay();
                  await successPage.verifySuccessPageRedirection("/onepage/success/");
                  await successPage.verifyOrderSuccessMessage();
                  await successPage.verifyScienceDirectLogOnButton();
                  await successPage.getSubscriptionId('INR');
                  await successPage.clickManageSubscription();
                  if (isRegression) {
                    await emailValidation.verifyOrderConfirmationMailD2r({
                      successPage,
                      checkoutPage,
                      emailSubject: twelveMonthPlan.emailSubject,
                      credentials: gmailCredentialsB2B,
                    });                    
                    await orrValidationD2R({
                      checkoutPage,
                      subscriptionPage,
                      userName,
                      testData,
                      countryCode: 'USD',
                    });
                  }
                }
              }
            );
             
