// d2rConfig.ts

// ─── Subscription Plans (USD, EUR, GBP) ───────────────────────────────────────
export const envPrefix =
  process.env.ENV?.toUpperCase() === "PROD"
    ? "PROD"
    : "UAT";

export const currencies = [
  {
    code: "USD",
    price: {
     ThreeMonths: "US $90.00",
      Monthly: "US $32.00",
      Yearly: "US $320.00",
    },
  },
  {
    code: "EUR",
    price: {
     ThreeMonths: "€80.00",
      Monthly: "€29.00",
      Yearly: "€290.00",
    },
  },
  {
    code: "GBP",
    price: {
      ThreeMonths: "£70.00",
      Monthly: "£25.00",
      Yearly: "£250.00",
    },
  },
  {
    code: "JPY",
    price: {
      ThreeMonths: "¥14,000",
      Monthly: "¥5,000",
      Yearly: "¥50,000.00",
    },
  },
];

export const plans = [
  { 
    name: "ThreeMonths",
    billingCycleMonths: 3,
    addProduct: "addThreeMonthsProduct",
    emailSubject: "LeapSpace subscription confirmation:",
  },
  {
    name: "Monthly",
    billingCycleMonths: 1,
    addProduct: "addMonthlyProduct",
    emailSubject: "LeapSpace subscription confirmation:",
  },
  {
    name: "Yearly",
    billingCycleMonths: 12,
    addProduct: "addYearlyProduct",
    emailSubject: "LeapSpace subscription confirmation:",
  },
] as const;

export type PlanName = (typeof plans)[number]["name"];

// ─── One-Time Plans (INR, CNY) ────────────────────────────────────────────────

export const oneTimePlans = [
  {
    planName: "OneMonth",
    planType: "1 month",
    addProduct: "addOneMonthProduct",
    emailSubject: "Your LeapSpace order confirmation:",
    price: {
      INR: "US $32.00",
      CNY: "CNY ¥220.00",
    },
  },
   {
    planName: "ThreeMonths",
    planType: "3 month",
    addProduct: "addThreeMonthsProduct",
    emailSubject: "Your LeapSpace order confirmation:",
    price: {
      INR: "US $96.00",
      CNY: "CNY ¥660.00",
    },
  },
 {
    planName: "SixMonths",
    planType: "6 month",
    addProduct: "addSixMonthsProduct",
    emailSubject: "Your LeapSpace order confirmation:",
    price: {
      INR: "US $192.00",
      CNY: "CNY ¥1320.00",
    },
  },
  {
    planName: "TwelveMonths",
    planType: "12 month",
    addProduct: "addTwelveMonthsProduct",
    emailSubject: "Your LeapSpace order confirmation:",
    price: {
      INR: "US $320.00",
      CNY: "CNY ¥2220.00",
    },
  },
] as const;

export type OneTimePlanName = (typeof oneTimePlans)[number]["planName"];
export type OneTimeCurrencyCode = "INR" | "CNY";