import { expect } from "@playwright/test";
import * as cheerio from "cheerio";
import {
  getLatestUnreadOrderEmail,
  checkForPdfAttachment,
  getRegistrationRequestMail,
  gmailCredentials,
} from "./emailUtility";
import { convertCurrency } from "./convertCurrency";

// ---------------------------------------------------------------------------
// Structural interfaces — keep these decoupled from any app-level fixture type
// ---------------------------------------------------------------------------

interface WithOrderNumber {
  orderNumber?: string;
}

interface IopReviewAndPaymentPage {
  taxFlag: boolean;
  taxValue: number;
  discountFlag: boolean;
  discountValue: number;
  orderTotal: number;
  paymentMethod: string;
}

interface WithOpen {
  open(url: string): Promise<void>;
}

interface WithTaxValidationStatus {
  taxValidationStatus?: string;
}

interface D2rCheckoutPage {
  orderSubtotal?: string;
  taxFlag: boolean;
  taxValue?: string;
  grandTotal?: string;
  discountFlag: boolean;
  discountValue?: string;
  paymentMethod: string;
}

interface D2rSuccessPage {
  subscriptionId?: string;
}

interface D2rECapturePage {
  paymentMethod: string;
}

// ---------------------------------------------------------------------------
// IOP email validation
// ---------------------------------------------------------------------------

export const verifyOrderConfirmationMail = async ({
  ecapturePage,
  reviewAndPaymentPage,
  credentials,
}: {
  ecapturePage: WithOrderNumber;
  reviewAndPaymentPage: IopReviewAndPaymentPage;
  credentials: gmailCredentials;
}) => {
  if (!ecapturePage.orderNumber) {
    throw new Error("Order number is undefined.");
  }

  const emailHtml = await getLatestUnreadOrderEmail(
    "Confirmation of your Elsevier Business eCommerce order",
    ecapturePage.orderNumber,
    credentials,
  );

  if (emailHtml) {
    console.log("Email details:");
    const $ = cheerio.load(emailHtml.htmlBody);

    console.log("Subject:", emailHtml.subject);
    const header = $("h1").text().trim();
    expect(header, "Verify that the header in the email is correct").toBe(
      `Your Order #${ecapturePage.orderNumber}`,
    );

    const subtotal = (
      convertCurrency($("tr.subtotal span.price").text().trim()) ?? 0
    ).toFixed(2);
    void subtotal; // captured for potential future assertions

    console.log(reviewAndPaymentPage.taxFlag);

    if (reviewAndPaymentPage.taxFlag && reviewAndPaymentPage.taxValue !== 0) {
      const taxFromEmail = (
        convertCurrency($("tr.totals-tax span.price").text().trim()) ?? 0
      ).toFixed(2);
      expect(taxFromEmail, "Tax is incorrect in email").toBe(
        Number(reviewAndPaymentPage.taxValue).toFixed(2),
      );
    }

    if (
      reviewAndPaymentPage.discountFlag &&
      reviewAndPaymentPage.discountValue !== 0
    ) {
      const discount = (
        convertCurrency($("tr.discount > td > span").text().trim()) ?? 0
      ).toFixed(2);
      expect(discount, "Discount is incorrect in email").toBe(
        Number(reviewAndPaymentPage.discountValue).toFixed(2),
      );
    }

    const grandTotal = (
      convertCurrency($("tr.grand_total span.price").text().trim()) ?? 0
    ).toFixed(2);

    expect(Number(grandTotal), "Grand Total is incorrect in email").toBeCloseTo(
      Number(reviewAndPaymentPage.orderTotal),
      2,
    );

    const paymentMethod = $("dl.payment-method dt").text().trim();
    expect(paymentMethod, "Payment method Validation").toBe(
      reviewAndPaymentPage.paymentMethod,
    );
  } else {
    console.log("No matching email found.");
  }
};

export const verifyTaxExemptionValidationRequestMail = async ({
  homePage,
  ecapturePage,
  userName,
  credentials,
}: {
  homePage: WithOpen;
  ecapturePage: WithOrderNumber;
  userName: string;
  credentials: gmailCredentials;
}) => {
  if (!ecapturePage.orderNumber) {
    throw new Error("Order number is undefined.");
  }

  const hasPdf = await checkForPdfAttachment(
    "Tax exemption validation request",
    ecapturePage.orderNumber,
    credentials,
  );
  expect(hasPdf, "PDF attachment check failed").toBeTruthy();

  const emailHtml = await getLatestUnreadOrderEmail(
    "Tax exemption validation request",
    ecapturePage.orderNumber,
    credentials,
  );

  if (emailHtml) {
    console.log("Email details:");
    const $ = cheerio.load(emailHtml.htmlBody);

    console.log(emailHtml.htmlBody);
    const customerEmail = $("p:contains('Customer Email')")
      .text()
      .replace("Customer Email:", "")
      .trim();
    expect(customerEmail).toBe(userName);

    const orderNo = $("p:contains('Order No')")
      .text()
      .replace("Order No:", "")
      .trim()
      .replace(/^#/, "");
    expect(orderNo).toBe(ecapturePage.orderNumber);

    const hereLink = $("a:contains('HERE')").attr("href");
    if (hereLink) await homePage.open(hereLink);
  }
};

export const verifyTaxExemptionValidationConfirmationMail = async ({
  ecapturePage,
  userName,
  taxExemptionPage,
  credentials,
}: {
  ecapturePage: WithOrderNumber;
  userName: string;
  taxExemptionPage: WithTaxValidationStatus;
  credentials: gmailCredentials;
}) => {
  if (!ecapturePage.orderNumber) {
    throw new Error("Order number is undefined.");
  }

  const emailHtml = await getLatestUnreadOrderEmail(
    `Tax Exemption validation - ${taxExemptionPage.taxValidationStatus} confirmation`,
    ecapturePage.orderNumber,
    credentials,
  );

  if (emailHtml) {
    console.log("Email details:");
    const $ = cheerio.load(emailHtml.htmlBody);

    console.log(emailHtml.htmlBody);
    const customerEmail = $("p:contains('Customer Email')")
      .text()
      .replace("Customer Email:", "")
      .trim();
    expect(customerEmail).toBe(userName);

    const orderNo = $("p:contains('Order ID')")
      .text()
      .replace(/Order ID\s*:\s*/, "")
      .trim();
    expect(orderNo).toBe(ecapturePage.orderNumber);
  }
};

// ---------------------------------------------------------------------------
// D2R email validation
// ---------------------------------------------------------------------------

export const verifyConfirmationMail = async ({
  homePage,
  userName,
  credentials,
}: {
  homePage: WithOpen;
  userName: string;
  credentials: gmailCredentials;
}) => {
  const emailHtml = await getRegistrationRequestMail(
    "Confirm your email",
    userName,
    credentials,
  );

  if (emailHtml) {
    console.log("Email details:");
    const $ = cheerio.load(emailHtml.htmlBody);

    console.log(emailHtml.htmlBody);
    const confirmLink = $("a")
      .filter((_, el) =>
        $(el).text().trim().toLowerCase().includes("confirm email"),
      )
      .attr("href");
    console.log("Confirm Link:", confirmLink);
    if (confirmLink) await homePage.open(confirmLink);
  }
};

export const verifyOrderConfirmationMailD2r = async ({
  successPage,
  checkoutPage,
  emailSubject = "LeapSpace subscription confirmation:",
  credentials,
}: {
  successPage: D2rSuccessPage;
  checkoutPage: D2rCheckoutPage;
  emailSubject?: string;
  credentials: gmailCredentials;
}) => {
  if (!successPage.subscriptionId) {
    throw new Error("Subscription ID is undefined.");
  }

  const emailHtml = await getLatestUnreadOrderEmail(
    emailSubject,
    successPage.subscriptionId,
    credentials,
  );

  if (emailHtml) {
    console.log("Email details:");
    const $ = cheerio.load(emailHtml.htmlBody);

    console.log("Subject:", emailHtml.subject);

    const subtotal = $("tr.subtotal .price").first().text().trim();
    console.log("Subtotal from email:", subtotal);
    expect(subtotal).toBe(checkoutPage.orderSubtotal);

    if (checkoutPage.taxFlag) {
      const taxFromEmail = $("tr.totals-tax .price").first().text().trim();
      console.log("Tax from email:", taxFromEmail);
      expect(taxFromEmail).toBe(checkoutPage.taxValue);
    }

    const grandTotal = $("tr.grand_total .price").first().text().trim();
    console.log("Grand Total from email:", grandTotal);
    expect(grandTotal).toBe(checkoutPage.grandTotal);

    if (checkoutPage.discountFlag) {
      const discountValue = $("tr.discount td span.price").first().text().trim();
      console.log("Discount from email:", discountValue);
      expect(discountValue).toBe(checkoutPage.discountValue);
    }

    const paymentMethod = $(".payment-method .title").first().text().trim();
    console.log("Payment Method from email:", paymentMethod);
    expect(paymentMethod.trim().toLowerCase()).toBe(
    checkoutPage.paymentMethod.trim().toLowerCase());
  }
};

// ---------------------------------------------------------------------------
// Regional stores  Email Validation
// ---------------------------------------------------------------------------

const retryCount = 5;

export async function verifyOrderConfirmationMailForRegional(
  subjectKeyword: string,
  orderNumber: string,
  subTotalPrice: string,
  taxAmount: string,
  orderTotalPrice: string,
  credentials: gmailCredentials,
): Promise<void> {
  let emailResult: any;

  for (let attempt = 1; attempt <= retryCount; attempt++) {
    console.log(`Order confirmation email fetch attempt ${attempt}`);
    try {
      emailResult = await getLatestUnreadOrderEmail(
        subjectKeyword,
        orderNumber,
        credentials,
      );
      if (emailResult) {
        console.log(`Order confirmation email found on attempt ${attempt}`);
        break;
      }
    } catch (error) {
      console.warn(`Attempt ${attempt} failed: ${(error as Error).message}`);
    }

    if (attempt < retryCount) {
      console.log(`Order confirmation email not yet received.`);
    }
  }

  if (!emailResult) {
    throw new Error(
      `Order confirmation email not received after ${retryCount} attempts for order ${orderNumber}`
    );
  }

  const $ = cheerio.load(emailResult.htmlBody);

  // Header
  const headerText = $("h1").text().trim();
  console.log(`Header is: ${headerText}`);
  expect(headerText, "Header is incorrect in Mail").toBe("Thank you for your order!");

  // Subject
  console.log(`Subject of the Mail is: ${emailResult.subject}`);
  expect(emailResult.subject, "Subject of the mail is incorrect").toBe(`${subjectKeyword}${orderNumber}`);

  // Order Number
  const emailOrderNumber = $("tr.email-summary span").first().text().trim();
  console.log(`Order Number is: ${emailOrderNumber}`);
  expect(emailOrderNumber, "Order Number is incorrect in Mail").toBe(orderNumber);

  // SubTotal
  const emailSubTotal = $("tr.subtotal span.price").text().trim();
  console.log(`SubTotal is: ${emailSubTotal}`);
  expect(emailSubTotal, "Sub Total is incorrect in Mail").toBe(subTotalPrice.replace(/US/g, "").replace(/,/g, "")
  );

  // Tax
  const emailTax = $("tr.totals-tax span.price").text().trim();
  console.log(`Tax is: ${emailTax}`);
  expect(emailTax, "Tax is incorrect in Mail").toBe(taxAmount.replace(/,/g, ""));

  // Grand Total
  const emailGrandTotal = $("tr.grand_total span.price").text().trim();
  console.log(`Grand Total is: ${emailGrandTotal}`);
  expect(emailGrandTotal, "Grand Total is incorrect in Mail").toBe(orderTotalPrice.replace(/US/g, "").replace(/,/g, ""));

  // Payment Method
  const paymentMethod = $("dl.payment-method dt").text().trim();
  console.log(`Payment Method is: ${paymentMethod}`);
  expect(paymentMethod, "Payment method is incorrect in Mail").toBe("Credit Card");
};