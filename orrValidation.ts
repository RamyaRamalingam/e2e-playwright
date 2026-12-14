import { expect, type APIRequestContext } from "@playwright/test";
import {
  assertFields,
  assertNoUnexpectedEventFailures,
  fetchOrrEvents,
  fetchOrrOrder,
  money,
  optionalMoney,
  round2,
  withOrrContext,
  type OrrOrderData,
} from "./orrUtilities";
// IOP / D2R validation
export interface OrrValidationParams {
  orrBaseURL: string;
  orderNumber: string | undefined;
  userName: string;
  subtotalNet: number;
  totalGross: number;
  totalDiscount: number;
  subtotalTax: number;
  fulfillerName?: string;
  isValidStatus: (status: string) => boolean;
  currency?: string;
  itemCount?: number;
}

export async function validateOrrOrder({
  orrBaseURL,
  orderNumber,
  userName,
  subtotalNet,
  totalGross,
  totalDiscount,
  subtotalTax,
  fulfillerName,
  isValidStatus,
  currency,
  itemCount,
}: OrrValidationParams): Promise<void> {
  if (!orderNumber) {
    throw new Error("Order number is not defined");
  }

  await withOrrContext(orrBaseURL, async (apiContext) => {
    const data: OrrOrderData = await fetchOrrOrder(apiContext, orderNumber);

    assertFields([
      {
        label: "Verify that the OrderID matches in the API response",
        actual: data.elsevierOrderNo,
        expected: orderNumber,
      },
      {
        label: "Verify that the customer mail id matches in the API response",
        actual: data.customerEmail,
        expected: userName,
      },
      {
        label: "Verify that the currency matches in the API response",
        actual: data.currency,
        expected: currency,
      },
      {
        label: "Verify that the subtotalAmount matches in the ORR API response",
        actual: data.subtotalNetAmount,
        expected: subtotalNet,
        money: true,
      },
      {
        label: "Verify that the total Gross amount matches in the API response",
        actual: data.totalGrossAmount,
        expected: totalGross,
        money: true,
      },
      {
        label: "Verify that the total Discount amount matches in the API response",
        actual: data.totalDiscountAmount,
        expected: totalDiscount,
        money: true,
      },
      {
        label: "Verify that the total Tax amount matches in the API response",
        actual: data.subtotalTaxAmount,
        expected: subtotalTax,
        money: true,
      },
      {
        label: "Verify that the item count matches in the API response",
        actual: data.itemCount,
        expected: itemCount,
      },
    ]);

    expect(
      isValidStatus(data.status),
      `Verify that the Order status matches in the API response (received "${data.status}")`,
    ).toBeTruthy();

    const items = data.items ?? [];
    if (fulfillerName !== undefined) {
      expect(
        items.length,
        "Expected the ORR API response to contain at least one item",
      ).toBeGreaterThan(0);
      expect(
        items[0].fulfillerName,
        "Verify that the fulfiller name matches the ORR API response",
      ).toBe(fulfillerName);
    }

    const events = await fetchOrrEvents(apiContext, orderNumber);
    assertNoUnexpectedEventFailures(events);
  });
}

interface WithOrderNumber {
  orderNumber?: string;
}

interface WithIopTotals {
  orderTotal: number;
  orderSubtotal: number;
  discountValue: number;
  taxValue: number;
}

interface WithIopCartPage {
  cartItemCount: number;
}

interface WithD2rTotals {
  grandTotal?: string;
  orderSubtotal?: string;
  discountValue?: string;
  taxValue?: string;
}

interface WithOrrAPI {
  ORRAPI: { baseURL: string };
}

interface WithGlobalTotals {
  subTotal: string;
  orderTotal: string;
  tax: string;
  discount: string;
}

interface WithGlobalCartCount {
  cartItemCount?: number;
}

export async function orrValidationGlobal({
  billingPage,
  cartPage,
  orderConfirmationPage,
  testData,
  userName,
}: {
  billingPage: WithGlobalTotals;
  cartPage: WithGlobalCartCount;
  orderConfirmationPage: WithOrderNumber;
  testData: WithOrrAPI;
  userName: string;
}): Promise<void> {
  if (cartPage.cartItemCount === undefined) {
    throw new Error("Cart item count was not captured before ORR validation");
  }

  const discount = optionalMoney(billingPage.discount, "discount");

  await validateOrrOrder({
    orrBaseURL: testData.ORRAPI.baseURL,
    orderNumber: orderConfirmationPage.orderNumber,
    userName,
    subtotalNet: money(billingPage.subTotal, "subTotal") - discount,
    totalGross: money(billingPage.orderTotal, "orderTotal"),
    totalDiscount: discount,
    subtotalTax: money(billingPage.tax, "tax"),
    isValidStatus: (status) => status === "OK",
    itemCount: cartPage.cartItemCount,
  });
}

export async function orrValidation({
  ecapturePage,
  reviewAndPaymentPage,
  cartPage,
  testData,
  userName,
}: {
  ecapturePage: WithOrderNumber;
  reviewAndPaymentPage: WithIopTotals;
  cartPage: WithIopCartPage;
  testData: WithOrrAPI;
  userName: string;
}): Promise<void> {
  await validateOrrOrder({
    orrBaseURL: testData.ORRAPI.baseURL,
    orderNumber: ecapturePage.orderNumber,
    userName,
    subtotalNet: reviewAndPaymentPage.orderSubtotal - reviewAndPaymentPage.discountValue,
    totalGross: reviewAndPaymentPage.orderTotal,
    totalDiscount: reviewAndPaymentPage.discountValue,
    subtotalTax: reviewAndPaymentPage.taxValue,
    fulfillerName: "ScienceDirect",
    isValidStatus: (status) => status === "CREDIT_CHECK_FAILED" || status === "OK",
    itemCount: cartPage.cartItemCount,
  });
}

export async function orrValidationD2R({
  checkoutPage,
  subscriptionPage,
  testData,
  userName,
  countryCode,
}: {
  checkoutPage: WithD2rTotals;
  subscriptionPage: WithOrderNumber;
  testData: WithOrrAPI;
  userName: string;
  countryCode: string;
}): Promise<void> {
  const discountValue = optionalMoney(checkoutPage.discountValue, "discountValue");

  await validateOrrOrder({
    orrBaseURL: testData.ORRAPI.baseURL,
    orderNumber: subscriptionPage.orderNumber,
    userName,
    subtotalNet: optionalMoney(checkoutPage.orderSubtotal, "orderSubtotal") - discountValue,
    totalGross: optionalMoney(checkoutPage.grandTotal, "grandTotal"),
    totalDiscount: discountValue,
    subtotalTax: optionalMoney(checkoutPage.taxValue, "taxValue"),
    fulfillerName: "PDS-FULFILMENT",
    isValidStatus: (status) => status === "OK",
    currency: countryCode,
  });
}

export type RegionalCountryCode =
  | "US"
  | "UK"
  | "DE"
  | "FR"
  | "EU"
  | "MEA"
  | "SP"
  | "LATAM"
  | "IN"
  | "ASIA"
  | "JP"
  | "ANZ"
  | "myIN"
  | "CKAI";

export interface OrrValidationRegionalParams {
  countryName: RegionalCountryCode;
  orrBaseURL: string;
  orderNumber: string;
  mailID: string;
  orderSubTotal: string;
  orderTotal: string;
  orderTax: string;
  discountRegional: string;
  isDiscountApplied: boolean;
  cartItemCount: number;
  isCatalogPriceRuleApplied: boolean;
  catalogDiscountPrice?: number;
  discountPaymentsPage?: string;
  eBook?: boolean;
  clinicalKey?: boolean;
  isMultiProduct?: boolean;
  testEnv?: string;
  shippingAmount?: string;
  clinicalKeyWeb?: boolean;
  clinicalKeyNowFreeTrial?: boolean;
  isTaxApplied?: boolean;
  isRewardsPointsUsed?: boolean;
  rewardDiscount?: string | number;
  anzSubTotal?: string;
  productCategory?: string;
}

const COUNTRIES_WITHOUT_CATALOG_DISCOUNT = new Set<RegionalCountryCode>(["DE", "FR", "IN"]);

function computeSubtotalAndDiscount(params: OrrValidationRegionalParams): {
  subTotal: number;
  discount: number;
} {
  let subTotal = money(params.orderSubTotal, "orderSubTotal");
  let discount = money(params.discountRegional, "discountRegional");

  if (params.isDiscountApplied) {
    subTotal = round2(subTotal - discount);
  }

  if (COUNTRIES_WITHOUT_CATALOG_DISCOUNT.has(params.countryName)) {
    if (params.isDiscountApplied) {
      discount = round2(optionalMoney(params.discountPaymentsPage, "discountPaymentsPage"));
    }
  } else if (params.isCatalogPriceRuleApplied) {
    const catalogDiscount = params.catalogDiscountPrice ?? 0;
    discount = params.isDiscountApplied
      ? round2(catalogDiscount + optionalMoney(params.discountPaymentsPage, "discountPaymentsPage"))
      : catalogDiscount;
  }

  return { subTotal, discount };
}

interface OrderContext {
  data: OrrOrderData;
  orderNumber: string;
  mailID: string;
  cartItemCount: number;
  total: number;
  subTotal: number;
  discount: number;
  orderTax: string;
  rewardPoints: number;

  eBook: boolean;
  clinicalKey: boolean;
  isMultiProduct: boolean;
  clinicalKeyWeb: boolean;
  clinicalKeyNowFreeTrial: boolean;
  isTaxApplied: boolean;
  isRewardsPointsUsed: boolean;
  isCatalogPriceRuleApplied: boolean;
  isDiscountApplied: boolean;
  testEnv?: string;
  productCategory?: string;
  shippingAmount?: string;
  anzSubTotal?: string;
  catalogDiscountPrice?: number;
}

function buildOrderContext(
  params: OrrValidationRegionalParams,
  data: OrrOrderData,
  amounts: { total: number; subTotal: number; discount: number },
): OrderContext {
  return {
    data,
    orderNumber: params.orderNumber,
    mailID: params.mailID,
    cartItemCount: params.cartItemCount,
    ...amounts,
    orderTax: params.orderTax,
    rewardPoints: optionalMoney(params.rewardDiscount, "rewardDiscount"),
    eBook: params.eBook ?? false,
    clinicalKey: params.clinicalKey ?? false,
    isMultiProduct: params.isMultiProduct ?? false,
    clinicalKeyWeb: params.clinicalKeyWeb ?? false,
    clinicalKeyNowFreeTrial: params.clinicalKeyNowFreeTrial ?? false,
    isTaxApplied: params.isTaxApplied ?? false,
    isRewardsPointsUsed: params.isRewardsPointsUsed ?? false,
    isCatalogPriceRuleApplied: params.isCatalogPriceRuleApplied,
    isDiscountApplied: params.isDiscountApplied,
    testEnv: params.testEnv,
    productCategory: params.productCategory,
    shippingAmount: params.shippingAmount,
    anzSubTotal: params.anzSubTotal,
    catalogDiscountPrice: params.catalogDiscountPrice,
  };
}

interface CountryRule {
  orderNo?: (orderNumber: string) => string;
  tax?: (order: OrderContext) => number;
  subtotalNet?: (order: OrderContext) => number;
  discount?: ((order: OrderContext) => number) | false;
  itemCount?: ((order: OrderContext) => number | false) | false;
  extra?: (order: OrderContext, apiContext: APIRequestContext) => Promise<void> | void;
}

const lowerH = (orderNumber: string): string => orderNumber.replace("H", "h");
const lowerO = (orderNumber: string): string => orderNumber.replace("O", "o");
const pageTax = (order: OrderContext): number => money(order.orderTax, "orderTax");

const COUNTRY_RULES: Record<RegionalCountryCode, CountryRule> = {
  US: {
    orderNo: lowerH,
    tax: (order) =>
      order.eBook && !order.clinicalKey && !order.isMultiProduct ? 0 : pageTax(order),
    itemCount: false,
    extra: (order) => {
      const quantityOrdered = (order.data.items ?? []).reduce(
        (sum, item) => sum + Number(item.qty),
        0,
      );
      expect(quantityOrdered, "Total quantity in ORR should match cart item count").toBe(
        order.cartItemCount,
      );
    },
  },

  UK: {
    tax: (order) =>
      order.eBook && !order.clinicalKey && !order.isMultiProduct ? 0 : pageTax(order),
  },

  DE: {
    orderNo: lowerH,
    tax: (order) => {
      const env = order.testEnv?.toLowerCase();
      return env === "uat" || (env === "staging" && order.eBook) ? pageTax(order) : 0;
    },
  },

  FR: {
    orderNo: lowerH,
    subtotalNet: (order) =>
      order.eBook || order.clinicalKeyWeb
        ? round2(order.subTotal - (order.data.subtotalTaxAmount || 0))
        : order.subTotal,
    discount: false,
    extra: (order) =>
      assertFields([
        {
          label: "Shipping amount is incorrect in ORR",
          actual: order.data.shippingGrossAmount,
          expected: optionalMoney(order.shippingAmount, "shippingAmount"),
          money: true,
        },
      ]),
  },

  EU: {
    tax: (order) => (order.clinicalKeyNowFreeTrial ? 0 : pageTax(order)),
  },

  MEA: {
    orderNo: lowerH,
    tax: (order) => (order.isTaxApplied ? pageTax(order) : 0),
    extra: (order, apiContext) => assertMeaFulfillmentEvent(apiContext, order.orderNumber),
  },

  SP: {
    orderNo: lowerH,
    tax: pageTax,
    discount: false,
  },

  LATAM: {},

  IN: {
    tax: (order) => (order.clinicalKeyNowFreeTrial ? 0 : pageTax(order)),
    discount: false,
  },

  ASIA: {
    tax: (order) => (order.isTaxApplied ? pageTax(order) : 0),
    subtotalNet: (order) =>
      order.isRewardsPointsUsed ? round2(order.subTotal - order.rewardPoints) : order.subTotal,
    discount: (order) => (order.isRewardsPointsUsed ? order.rewardPoints : order.discount),
  },

  JP: {
    tax: pageTax,
  },

  ANZ: {
    orderNo: lowerO,
    subtotalNet: (order) => anzAmounts(order).subTotal,
    tax: (order) => anzAmounts(order).tax,
    discount: (order) => anzAmounts(order).discount,
    itemCount: (order) => (order.productCategory === "bundle" ? false : order.cartItemCount),
  },

  myIN: {},

  CKAI: {},
};

interface AnzAmounts {
  subTotal: number;
  tax: number;
  discount: number;
}

function computeAnzAmounts(order: OrderContext): AnzAmounts {
  let tax = pageTax(order);
  let subTotal = optionalMoney(order.anzSubTotal, "anzSubTotal");
  let discount = order.discount;

  if (order.isRewardsPointsUsed) {
    discount = order.rewardPoints;

    if (order.total === 0) {
      discount = round2(order.rewardPoints - tax);
      tax = 0;
      subTotal = 0;
    } else {
      subTotal = round2(subTotal - order.rewardPoints);
    }
  } else if (order.isCatalogPriceRuleApplied) {
    discount = order.catalogDiscountPrice ?? 0;
  } else if (order.isDiscountApplied) {
    subTotal = round2(subTotal - discount);
  }

  return { subTotal, tax, discount };
}

const anzCache = new WeakMap<OrderContext, AnzAmounts>();

function anzAmounts(order: OrderContext): AnzAmounts {
  let amounts = anzCache.get(order);
  if (!amounts) {
    amounts = computeAnzAmounts(order);
    anzCache.set(order, amounts);
  }
  return amounts;
}

async function assertMeaFulfillmentEvent(
  apiContext: APIRequestContext,
  orderNumber: string,
): Promise<void> {
  const events = await fetchOrrEvents(apiContext, orderNumber);
  expect(events[0]?.status, "First ORR fulfillment event status is incorrect").toBe("Success");
}

function assertOrderFields(rule: CountryRule, order: OrderContext): void {
  const itemCount =
    rule.itemCount === false ? false : (rule.itemCount?.(order) ?? order.cartItemCount);
  const discount =
    rule.discount === false ? undefined : (rule.discount?.(order) ?? order.discount);

  assertFields([
    {
      label: "Order Number is incorrect in ORR",
      actual: order.data.elsevierOrderNo,
      expected: rule.orderNo ? rule.orderNo(order.orderNumber) : order.orderNumber,
    },
    {
      label: "Subtotal Net Amount is incorrect in ORR",
      actual: order.data.subtotalNetAmount,
      expected: rule.subtotalNet?.(order) ?? order.subTotal,
      money: true,
    },
    {
      label: "Total Gross Amount is incorrect in ORR",
      actual: order.data.totalGrossAmount,
      expected: order.total,
      money: true,
    },
    {
      label: "Customer Email is incorrect in ORR",
      actual: order.data.customerEmail,
      expected: order.mailID,
    },
    { label: "Order Status is incorrect in ORR", actual: order.data.status, expected: "OK" },
    {
      label: "SubTotal Tax Amount is incorrect in ORR",
      actual: order.data.subtotalTaxAmount,
      expected: rule.tax?.(order),
      money: true,
    },
    {
      label: "Total Discount Amount is incorrect in ORR",
      actual: order.data.totalDiscountAmount,
      expected: discount,
      money: true,
    },
    {
      label: "Item count is incorrect in ORR",
      actual: order.data.itemCount,
      expected: itemCount === false ? undefined : itemCount,
    },
  ]);
}

export async function orrValidationRegional(params: OrrValidationRegionalParams): Promise<void> {
  const rule = COUNTRY_RULES[params.countryName];
  if (!rule) {
    throw new Error(`Unsupported country: ${params.countryName}`);
  }

  const total = money(params.orderTotal, "orderTotal");
  const { subTotal, discount } = computeSubtotalAndDiscount(params);

  console.log(
    `Payment Page Price Details #\nOrder Total: ${total}\nOrder Sub Total: ${subTotal}\nDiscount: ${discount}\n${params.orrBaseURL}/orders/${params.orderNumber}`,
  );

  await withOrrContext(params.orrBaseURL, async (apiContext) => {
    const data = await fetchOrrOrder(apiContext, params.orderNumber);
    const order = buildOrderContext(params, data, { total, subTotal, discount });

    assertOrderFields(rule, order);
    await rule.extra?.(order, apiContext);
  });
}
