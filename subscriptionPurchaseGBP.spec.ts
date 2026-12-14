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

// Map currency code to testData.addressDetails key
const currencyAddressMap: Record<string, string> = {
  GBP: "UK",
};

test(`A new user can purchase a Leapspace Three Months subscription using GBP currency with visa card payment method @GBP-REGRESSION-UAT @GBP-REGRESSION-PROD`,
  async ({
    homePage,
    loginPage,
    ecapturePage,
    checkoutPage,
    testData,
    successPage,
    subscriptionPage,
  }) => {
    const price = currencies[2].price[plans[0].name];
    const addressKey = currencyAddressMap['GBP'];
    const address = testData.addressDetails[addressKey];

    await loginPage.open('GBP');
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
      await successPage.getSubscriptionId(currencies[2].code);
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
          'GBP',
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
          countryCode: currencies[2].code,
        });
      }
    }
  }
);


test(`A new user can purchase a Leapspace Monthly subscription using GBP currency with visa card payment method @GBP-REGRESSION-UAT @GBP-REGRESSION-PROD`, async ({
  homePage,
  loginPage,
  ecapturePage,
  checkoutPage,
  testData,
  successPage,
  subscriptionPage,
}) => {
  const price = currencies[2].price[plans[1].name];
  const addressKey = currencyAddressMap['GBP'];
  const address = testData.addressDetails[addressKey];

  await loginPage.open('GBP');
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
  const priceDetails = await checkoutPage.verifyTaxAmount();
  await checkoutPage.verifyEcaptureSection();
  if (isUAT) {
    await checkoutPage.selectEcapturePaymentMethod("Credit card");
    await ecapturePage.fillPaymentDetailsInEPay(Visa);
    await checkoutPage.payAndPlaceOrder();
    await successPage.verifySuccessPageRedirection("/onepage/success/");
    await successPage.verifyOrderSuccessMessage();
    await successPage.verifyScienceDirectLogOnButton();
    await successPage.getSubscriptionId(currencies[2].code);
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
        'GBP',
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
        countryCode: currencies[2].code,
      });
    }
  }
}
);

test(`A new user can purchase a Leapspace Yearly subscription using GBP currency with visa card payment method @GBP-REGRESSION-UAT @GBP-REGRESSION-PROD`,
  async ({
    homePage,
    loginPage,
    ecapturePage,
    checkoutPage,
    testData,
    successPage,
    subscriptionPage,
  }) => {
    const price = currencies[2].price[plans[2].name];
    const addressKey = currencyAddressMap['GBP'];
    const address = testData.addressDetails[addressKey];

    await loginPage.open('GBP');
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
    const priceDetails = await checkoutPage.verifyTaxAmount();
    await checkoutPage.verifyEcaptureSection();
    if (isUAT) {
      await checkoutPage.selectEcapturePaymentMethod("Credit card");
      await ecapturePage.fillPaymentDetailsInEPay(Visa);
      await checkoutPage.payAndPlaceOrder();
      await successPage.verifySuccessPageRedirection("/onepage/success/");
      await successPage.verifyOrderSuccessMessage();
      await successPage.verifyScienceDirectLogOnButton();
      await successPage.getSubscriptionId(currencies[2].code);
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
        'GBP',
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
          countryCode: currencies[2].code,
        });
      }
    }
  }
);
