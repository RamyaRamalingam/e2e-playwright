import { test } from "../../fixtures/fixtures";
import { plans, currencies } from "../../config/testConfig";
import * as emailValidation from "../../../../shared/utilities/emailValidation";
import { gmailCredentialsB2B } from "../../../iop/test-data/testData";
import { Visa } from "../../test-data/testData";
import { orrValidationD2R } from "../../../../shared/utilities/orrValidation";

const env = process.env.ENV?.toUpperCase();
const testSet = process.env.TESTSET?.toLowerCase();

const isUAT = env === "UAT";
const isRegression = testSet === "regression";

const currencyAddressMap: Record<string, string> = { 
  JPY: "JP",
};

 test(`A new user can purchase a Leapspace Three Months subscription using JPY currency with visa card payment method @JPY-REGRESSION-UAT @JPY-REGRESSION-PROD`,
        async ({
          homePage,
          loginPage,
          ecapturePage,
          checkoutPage,
          testData,
          successPage,
          subscriptionPage,
        }) => {
          const price = currencies[3].price[plans[0].name];
          const addressKey = currencyAddressMap['JPY'];
          const address = testData.addressDetails[addressKey];

          await loginPage.open('JPY');
          await homePage.verifyloggedIn();
          await homePage[plans[0].addProduct]();
         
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
            await checkoutPage.selectEcapturePaymentMethod("Credit card");
            await ecapturePage.fillPaymentDetailsInEPay(Visa);
            await checkoutPage.payAndPlaceOrder();
            await successPage.verifySuccessPageRedirection("/onepage/success/");
            await successPage.verifyOrderSuccessMessage();
            await successPage.verifyScienceDirectLogOnButton();
            await successPage.getSubscriptionId(currencies[3].code);
            await successPage.clickManageSubscription();
            await subscriptionPage.verifyPaymentHistory(checkoutPage);

            if (isRegression) {
              await emailValidation.verifyOrderConfirmationMailD2r({
                successPage,
                checkoutPage,
                emailSubject: plans[0].emailSubject,
                credentials: gmailCredentialsB2B,
              });              
              await orrValidationD2R({
                checkoutPage,
                subscriptionPage,
                userName,
                testData,
                countryCode: currencies[3].code,
              });
            }
          }
        }
      );

       test(`A new user can purchase a Leapspace Monthly subscription using JPY currency with visa card payment method @JPY-REGRESSION-UAT @JPY-REGRESSION-PROD`,
              async ({
                homePage,
                loginPage,
                ecapturePage,
                checkoutPage,
                testData,
                successPage,
                subscriptionPage,
              }) => {
                const price = currencies[3].price[plans[1].name];
                const addressKey = currencyAddressMap['JPY'];
                const address = testData.addressDetails[addressKey];
      
                await loginPage.open('JPY');
                await homePage.verifyloggedIn();
                await homePage[plans[1].addProduct]();
               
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
                  await checkoutPage.selectEcapturePaymentMethod("Credit card");
                  await ecapturePage.fillPaymentDetailsInEPay(Visa);
                  await checkoutPage.payAndPlaceOrder();
                  await successPage.verifySuccessPageRedirection("/onepage/success/");
                  await successPage.verifyOrderSuccessMessage();
                  await successPage.verifyScienceDirectLogOnButton();
                  await successPage.getSubscriptionId(currencies[3].code);
                  await successPage.clickManageSubscription();
                  await subscriptionPage.verifyPaymentHistory(checkoutPage);
      
                  if (isRegression) {
                    await emailValidation.verifyOrderConfirmationMailD2r({
                      successPage,
                      checkoutPage,
                      emailSubject: plans[1].emailSubject,
                      credentials: gmailCredentialsB2B,
                    });                    
                    await orrValidationD2R({
                      checkoutPage,
                      subscriptionPage,
                      userName,
                      testData,
                      countryCode: currencies[3].code,
                    });
                  }
                }
              }
            );
test(`A new user can purchase a Leapspace Yearly subscription using JPY currency with visa card payment method @JPY-REGRESSION-UAT @JPY-REGRESSION-PROD`,
        async ({
          homePage,
          loginPage,
          ecapturePage,
          checkoutPage,
          testData,
          successPage,
          subscriptionPage,
        }) => {
          const price = currencies[3].price[plans[2].name];
          const addressKey = currencyAddressMap['JPY'];
          const address = testData.addressDetails[addressKey];

          await loginPage.open('JPY');
          await homePage.verifyloggedIn();
          await homePage[plans[2].addProduct]();
         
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
            await checkoutPage.selectEcapturePaymentMethod("Credit card");
            await ecapturePage.fillPaymentDetailsInEPay(Visa);
            await checkoutPage.payAndPlaceOrder();
            await successPage.verifySuccessPageRedirection("/onepage/success/");
            await successPage.verifyOrderSuccessMessage();
            await successPage.verifyScienceDirectLogOnButton();
            await successPage.getSubscriptionId(currencies[3].code);
            await successPage.clickManageSubscription();
            await subscriptionPage.verifyPaymentHistory(checkoutPage);

            if (isRegression) {
              await emailValidation.verifyOrderConfirmationMailD2r({
                successPage,
                checkoutPage,
                emailSubject: plans[2].emailSubject,
                credentials: gmailCredentialsB2B,
              });
              await orrValidationD2R({
                checkoutPage,
                subscriptionPage,
                userName,
                testData,
                countryCode: currencies[3].code,
              });
            }
          }
        }
      ); 