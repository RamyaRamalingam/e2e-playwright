import { test } from "../../fixtures/fixtures";
import { plans, currencies,envPrefix } from "../../config/testConfig";
import * as emailValidation from "../../../../shared/utilities/emailValidation";
import { gmailCredentialsB2B } from "../../../iop/test-data/testData";
import { magentoValidation } from "../../../../shared/utilities/magentoValidation";
import { orrValidationD2R } from "../../../../shared/utilities/orrValidation";
import { Visa } from "../../test-data/testData";

const env = process.env.ENV?.toUpperCase();
const testSet = process.env.TESTSET?.toLowerCase();

const isUAT = env === "UAT";
const isRegression = testSet === "regression";
const currencyAddressMap: Record<string, string> = {
  EUR: "DE", 
};

 test(`A new user can purchase a Leapspace Three Months subscription using EUR currency with visa card payment method @EUR-REGRESSION-UAT @EUR-REGRESSION-PROD`,
        async ({
          homePage,
          loginPage,
          ecapturePage,
          checkoutPage,
          testData,
          successPage,
          subscriptionPage,
        }) => {
          const price = currencies[1].price[plans[0].name];
          const addressKey = currencyAddressMap['EUR'];
          const address = testData.addressDetails[addressKey];

          await loginPage.open('EUR');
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
          const priceDetails = await checkoutPage.verifyTaxAmount();
          if (isUAT) {
            await checkoutPage.selectEcapturePaymentMethod("Credit card");
            await ecapturePage.fillPaymentDetailsInEPay(Visa);
            await checkoutPage.payAndPlaceOrder();
            await successPage.verifySuccessPageRedirection("/onepage/success/");
            await successPage.verifyOrderSuccessMessage();
            await successPage.verifyScienceDirectLogOnButton();
            await successPage.getSubscriptionId(currencies[1].code);
            await successPage.clickManageSubscription();
            await subscriptionPage.verifyPaymentHistory(checkoutPage);

            if (isRegression) {
              await emailValidation.verifyOrderConfirmationMailD2r({
                successPage,
                checkoutPage,
                emailSubject: plans[0].emailSubject,
                credentials: gmailCredentialsB2B,
              });
             await magentoValidation(
                'B2BAndD2R',
                'EUR',
                env,
                subscriptionPage.orderNumber,
                priceDetails.grandTotal,
                priceDetails.orderSubtotal,
                priceDetails.taxValue,
                '$0.00', //Discount amount
                '$0.00' //Shipping amount 
              );
              await orrValidationD2R({
                checkoutPage,
                subscriptionPage,
                userName,
                testData,
                countryCode: currencies[1].code,
              });
            }
          }
        }
      );

 test(`A new user can purchase a Leapspace Monthly subscription using EUR currency with visa card payment method @EUR-REGRESSION-UAT @EUR-REGRESSION-PROD`,
        async ({
          homePage,
          loginPage,
          ecapturePage,
          checkoutPage,
          testData,
          successPage,
          subscriptionPage,
        }) => {
          const price = currencies[1].price[plans[1].name];
          const addressKey = currencyAddressMap['EUR'];
          const address = testData.addressDetails[addressKey];

           await loginPage.open('EUR');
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
          const priceDetails = await checkoutPage.verifyTaxAmount();
          if (isUAT) {
            await checkoutPage.selectEcapturePaymentMethod("Credit card");
            await ecapturePage.fillPaymentDetailsInEPay(Visa);
            await checkoutPage.payAndPlaceOrder();
            await successPage.verifySuccessPageRedirection("/onepage/success/");
            await successPage.verifyOrderSuccessMessage();
            await successPage.verifyScienceDirectLogOnButton();
            await successPage.getSubscriptionId(currencies[1].code);
            await successPage.clickManageSubscription();
            await subscriptionPage.verifyPaymentHistory(checkoutPage);

            if (isRegression) {
              await emailValidation.verifyOrderConfirmationMailD2r({
                successPage,
                checkoutPage,
                emailSubject: plans[1].emailSubject,
                credentials: gmailCredentialsB2B,
              });
              await magentoValidation(
                'B2BAndD2R',
                'EUR',
                env,
                subscriptionPage.orderNumber,
                priceDetails.grandTotal,
                priceDetails.orderSubtotal,
                priceDetails.taxValue,
                '$0.00', //Discount amount
                '$0.00' //Shipping amount 
              );
              await orrValidationD2R({
                checkoutPage,
                subscriptionPage,
                userName,
                testData,
                countryCode: currencies[1].code,
              });
            }
          }
        }
      );

test(`A new user can purchase a Leapspace Yearly subscription using EUR currency with visa card payment method @EUR-REGRESSION-UAT @EUR-REGRESSION-PROD`,
      async ({
        homePage,
        loginPage,
        ecapturePage,
        checkoutPage,
        testData,
        successPage,
        subscriptionPage,
      }) => {
        const price = currencies[1].price[plans[2].name];
        const addressKey = currencyAddressMap['EUR'];
        const address = testData.addressDetails[addressKey];

        await loginPage.open('EUR');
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
        const priceDetails = await checkoutPage.verifyTaxAmount();
        if (isUAT) {
          await checkoutPage.selectEcapturePaymentMethod("Credit card");
          await ecapturePage.fillPaymentDetailsInEPay(Visa);
          await checkoutPage.payAndPlaceOrder();
          await successPage.verifySuccessPageRedirection("/onepage/success/");
          await successPage.verifyOrderSuccessMessage();
          await successPage.verifyScienceDirectLogOnButton();
          await successPage.getSubscriptionId(currencies[1].code);
          await successPage.clickManageSubscription();
          await subscriptionPage.verifyPaymentHistory(checkoutPage);

          if (isRegression) {
            await emailValidation.verifyOrderConfirmationMailD2r({
              successPage,
              checkoutPage,
              emailSubject: plans[2].emailSubject,
              credentials: gmailCredentialsB2B,
            });
            await magentoValidation(
                'B2BAndD2R',
                'EUR',
                env,
                subscriptionPage.orderNumber,
                priceDetails.grandTotal,
                priceDetails.orderSubtotal,
                priceDetails.taxValue,
                '$0.00', //Discount amount
                '$0.00' //Shipping amount 
              );
            await orrValidationD2R({
              checkoutPage,
              subscriptionPage,
              userName,
              testData,
              countryCode: currencies[1].code,
            });
          }
        }
      }
    );

 const monthlyPlan = plans.find(p => p.name === "Monthly")!;

 test.describe(`Monthly Subscription Purchase with Discount`, () => {

  test(`A new user can purchase Monthly subscription with Discount code - GBP Store @GBP-REGRESSION-UAT`, async ({
    
       page,
       homePage,
       loginPage,
       checkoutPage,
       testData,
       successPage,
       subscriptionPage,
       ecapturePage
  }, testInfo) => {
    test.skip(testInfo.project.name.includes('PROD'), 'Discount code LS30 not available on PROD');

    const currency = currencies.find(c => c.code === "GBP")!;
    const price = currency.price[monthlyPlan.name];

     await loginPage.open('GBP');
    await homePage.verifyloggedIn();
    
    await homePage[monthlyPlan.addProduct]();
    await checkoutPage.applyDiscountCode("LS30", "(applied to your next 2 payments)", true);
    const userName = await checkoutPage.getCustomerEmail();
    await checkoutPage.enterBillingAddress(
      testData.addressDetails["UK"].country,
      testData.addressDetails["UK"].streetAddress,
      testData.addressDetails["UK"].city,
      testData.addressDetails["UK"].zipCode,
      testData.addressDetails["UK"].state,
    );
    await checkoutPage.verifyOrderSummarySection(price);
    await checkoutPage.clickAcceptTermsAndConditions();
    await checkoutPage.clickReviewAndPay();
    await checkoutPage.verifyTaxAmount();
    await checkoutPage.verifyEcaptureSection();
    
    if (page.url().includes("uat")) {
      await checkoutPage.selectEcapturePaymentMethod("Credit card");
      await ecapturePage.fillPaymentDetailsInEPay(Visa);
      await ecapturePage.payAndPlaceOrderInEPay();
      await successPage.verifySuccessPageRedirection("/onepage/success/");
      await successPage.verifyOrderSuccessMessage();
      await successPage.verifyScienceDirectLogOnButton();
      await successPage.getSubscriptionId(currency.code);
      await successPage.clickManageSubscription();
      await subscriptionPage.verifyPaymentHistory();

      await orrValidationD2R({
        checkoutPage,
        subscriptionPage,
        userName,
        testData,
        countryCode: currency.code,
      });
    }
  });
});
