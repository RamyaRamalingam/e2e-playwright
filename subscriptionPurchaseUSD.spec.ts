import { test } from "../../fixtures/fixtures";
import { plans, currencies } from "../../config/testConfig";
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
  USD: "US",
};

test(`A new user can purchase a Leapspace Three Months subscription using USD currency with visa card payment method @USD-REGRESSION-UAT @USD-REGRESSION-PROD`,
  async ({
    homePage,
    loginPage,
    ecapturePage,
    checkoutPage,
    testData,
    successPage,
    subscriptionPage,
  }) => {
    const price = currencies[0].price[plans[0].name];
    const USD = currencies[0].code;
    const threemonthplan = plans[0];
    const addressKey = currencyAddressMap['USD'];
    const address = testData.addressDetails[addressKey];

    await loginPage.open(USD);
    await homePage.verifyloggedIn();
    await homePage[threemonthplan.addProduct]();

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
      await ecapturePage.selectEcapturePaymentMethod("Credit card");
      await ecapturePage.fillPaymentDetailsInEPay(Visa);
      await ecapturePage.payAndPlaceOrderInEPay();
      await successPage.verifySuccessPageRedirection("/onepage/success/");
      await successPage.verifyOrderSuccessMessage();
      await successPage.verifyScienceDirectLogOnButton();
      await successPage.getSubscriptionId(USD);
      await successPage.clickManageSubscription();
      await subscriptionPage.verifyPaymentHistory(checkoutPage);

      if (isRegression) {
        await emailValidation.verifyOrderConfirmationMailD2r({
          successPage,
          checkoutPage,
          emailSubject: threemonthplan.emailSubject,
          credentials: gmailCredentialsB2B,
        });
        await magentoValidation(
          'B2BAndD2R',
          'USD',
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
          countryCode: USD,
        });
      }
    }
  }
);


test(`A new user can purchase a Leapspace Monthly subscription using USD currency with visa card payment method @USD-REGRESSION-UAT @USD-REGRESSION-PROD`,
  async ({
    homePage,
    checkoutPage,
    loginPage,
    ecapturePage,
    testData,
    successPage,
    subscriptionPage,
  }) => {
    const price = currencies[0].price[plans[1].name];
    const USD = currencies[0].code;
    const monthlyplan = plans[1];
    const addressKey = currencyAddressMap['USD'];
    const address = testData.addressDetails[addressKey];

    await loginPage.open(USD);
    await homePage.verifyloggedIn();
    await homePage[monthlyplan.addProduct]();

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
    const priceDetails = await checkoutPage.verifyTaxAmount();
    await checkoutPage.verifyEcaptureSection();
    if (isUAT) {
      await ecapturePage.selectEcapturePaymentMethod("Credit card");
      await ecapturePage.fillPaymentDetailsInEPay(Visa);
      await ecapturePage.payAndPlaceOrderInEPay();
      await successPage.verifySuccessPageRedirection("/onepage/success/");
      await successPage.verifyOrderSuccessMessage();
      await successPage.verifyScienceDirectLogOnButton();
      await successPage.getSubscriptionId(USD);
      await successPage.clickManageSubscription();
      await subscriptionPage.verifyPaymentHistory(checkoutPage);

      if (isRegression) {
        await emailValidation.verifyOrderConfirmationMailD2r({
          successPage,
          checkoutPage,
          emailSubject: monthlyplan.emailSubject,
          credentials: gmailCredentialsB2B,
        });
        await magentoValidation(
          'B2BAndD2R',
          'USD',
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
          countryCode: USD,
        });
      }
    }
  }
);


test(`A new user can purchase a Leapspace Yearly subscription using USD currency with visa card payment method @USD-REGRESSION-UAT @USD-REGRESSION-PROD`,
  async ({
    homePage,
    loginPage,
    checkoutPage,
    ecapturePage,
    testData,
    successPage,
    subscriptionPage,
  }) => {
    const price = currencies[0].price[plans[2].name];
    const USD = currencies[0].code;
    const yearlyplan = plans[2];
    const addressKey = currencyAddressMap['USD'];
    const address = testData.addressDetails[addressKey];

    await loginPage.open(USD);
    await homePage.verifyloggedIn();
    await homePage[yearlyplan.addProduct]();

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
    const priceDetails = await checkoutPage.verifyTaxAmount();
    await checkoutPage.verifyEcaptureSection();
    if (isUAT) {
      await ecapturePage.selectEcapturePaymentMethod("Credit card");
      await ecapturePage.fillPaymentDetailsInEPay(Visa);
      await ecapturePage.payAndPlaceOrderInEPay();
      await successPage.verifySuccessPageRedirection("/onepage/success/");
      await successPage.verifyOrderSuccessMessage();
      await successPage.verifyScienceDirectLogOnButton();
      await successPage.getSubscriptionId(USD);
      await successPage.clickManageSubscription();
      await subscriptionPage.verifyPaymentHistory(checkoutPage);

      if (isRegression) {
        await emailValidation.verifyOrderConfirmationMailD2r({
          successPage,
          checkoutPage,
          emailSubject: yearlyplan.emailSubject,
          credentials: gmailCredentialsB2B,
        });
        await magentoValidation(
          'B2BAndD2R',
          'USD',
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
          countryCode: USD,
        });
      }
    }
  }
);

