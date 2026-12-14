import crypto from "crypto";
import { request, expect } from "@playwright/test";
import { convertCurrency } from "./convertCurrency";
import { magentoAPIRegional } from "../../apps/regional/test-data/testData";
import { magentoAPIGlobal } from "../../apps/global/test-data/testData";
import { magentoAPIB2BAndD2R } from "../../apps/d2r/test-data/testData";
// ---------------------------------------------------------------------------
// Common Methods
// ---------------------------------------------------------------------------

export interface MagentoOAuthCredentials {
  consumerKey: string;
  consumerSecret: string;
  accessToken: string;
  tokenSecret: string;
}

/** Encoding as required by OAuth 1.0 and Search Criteria */
function oauthEncode(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase(),
  );
}

/**
 * Builds an OAuth 1.0 Authorization header signed with HMAC-SHA256.
 * `url` must be the full URL without query string; query params go in `queryParams`.
 */
function buildOAuth1Header(
  method: string,
  url: string,
  queryParams: Record<string, string>,
  creds: MagentoOAuthCredentials,
): string {
  const oauthParams: Record<string, string> = {
    oauth_consumer_key: creds.consumerKey,
    oauth_nonce: crypto.randomBytes(16).toString("hex"),
    oauth_signature_method: "HMAC-SHA256",
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: creds.accessToken,
    oauth_version: "1.0",
  };

  const paramString = Object.entries({ ...queryParams, ...oauthParams })
    .map(([k, v]) => [oauthEncode(k), oauthEncode(v)])
    .sort((a, b) => (a[0] === b[0] ? a[1].localeCompare(b[1]) : a[0].localeCompare(b[0])))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");

  const baseString = [method.toUpperCase(), oauthEncode(url), oauthEncode(paramString)].join("&");
  const signingKey = `${oauthEncode(creds.consumerSecret)}&${oauthEncode(creds.tokenSecret)}`;
  const signature = crypto.createHmac("sha256", signingKey).update(baseString).digest("base64");

  const headerParams = { ...oauthParams, oauth_signature: signature };
  return (
    "OAuth " +
    Object.entries(headerParams)
      .map(([k, v]) => `${oauthEncode(k)}="${oauthEncode(v)}"`)
      .join(", ")
  );
}

// ---------------------------------------------------------------------------
// All Stores — Magento Validation (common steps + store-specific switch)
// ---------------------------------------------------------------------------

export type MagentoStoreType = "Regional" | "Global" | "B2BAndD2R";

export async function magentoValidation(
  storeType: MagentoStoreType,
  countryName: "US" | "GB" | "UK" | "EU" | "USD" | "EUR" | "GBP" | "FR" | "AU" | "JP",
  environment: "DEV" | "UAT" | "STAGING",
  orderNumber: string,
  orderTotal: string | number,
  orderSubTotal: string | number,
  tax: string | number,
  discount: string | number,
  shipping: string | number,
): Promise<void> {

  console.log(`Magento API validation for ${storeType} - ${countryName} store, Order #: ${orderNumber} - ${environment}`);

  // ---- Store-specific API config (switch) ----
  let apiBaseURL: string;
  let oauth: MagentoOAuthCredentials;
  switch (storeType) {
    case "Regional":
      apiBaseURL = magentoAPIRegional[environment];
      oauth = magentoAPIRegional.oauth[environment];
      break;
    case "Global":
      apiBaseURL = magentoAPIGlobal[environment];
      oauth = magentoAPIGlobal.oauth[environment];
      break;
    case "B2BAndD2R":
      apiBaseURL = magentoAPIB2BAndD2R[environment];
      oauth = magentoAPIB2BAndD2R.oauth[environment];
      break;
    default:
      throw new Error(`Unsupported Magento store type: ${storeType}`);
  }  

  // ---- Common: fetch order details using OAuth 1.0 (HMAC-SHA256) ----
  const apiContext = await request.newContext({ baseURL: apiBaseURL });
  const queryParams = {
    "searchCriteria[filterGroups][0][filters][0][field]": "increment_id",
    "searchCriteria[filterGroups][0][filters][0][value]": orderNumber,
  };
  const ordersUrl = new URL("rest/default/V1/orders", apiBaseURL).toString();
  console.log(`Magento API orders URL: ${ordersUrl}`);
  const orderResponse = await apiContext.get(ordersUrl, {
    headers: { Authorization: buildOAuth1Header("GET", ordersUrl, queryParams, oauth) },
    params: queryParams,
  });
  expect(orderResponse.status()).toBe(200);

  const data = await orderResponse.json();
  expect(data.items?.length, `No Magento order found for ${orderNumber}`).toBeGreaterThan(0);
  const order = data.items[0];

  // ---- Common: order values ----
  const storeId: number = order.store_id;
  const subtotalFromApi: number = order.subtotal;
  const discountFromApi: number = order.discount_amount;
  const taxFromApi: number = order.tax_amount;
  const shippingFromApi: number = order.shipping_amount;
  const totalPaidFromApi: number = order.grand_total;

  // ---- Common: amount + order checks ----
  const validateCommon = () => {
    expect(order.increment_id, "Order number is incorrect in Magento").toBe(orderNumber);        
    expect(taxFromApi, "Tax amount is incorrect in Magento").toBe(convertCurrency(tax) ?? 0);
    expect(Math.abs(discountFromApi), "Discount amount is incorrect in Magento").toBe(Math.abs(convertCurrency(discount) ?? 0));
    expect(shippingFromApi, "Shipping amount is incorrect in Magento").toBe(convertCurrency(shipping) ?? 0);
    expect(totalPaidFromApi, "Total amount is incorrect in Magento").toBe(convertCurrency(orderTotal) ?? 0);
    expect(subtotalFromApi, "Sub-total amount is incorrect in Magento").toBe(convertCurrency(orderSubTotal) ?? 0);
  };

  // ---- Store-specific validations (switch) ----
  switch (storeType) {
    case "Regional":
      switch (countryName) {
        case "US":
          validateCommon();
          expect(order.status, "Order state is incorrect in Magento").toBe("orr_processing");
          expect(order.status_histories[0].comment, "Exported to ORR status is incorrect in Magento").toBe("Order successfully exported to ORR");
          expect(order.store_currency_code, "Store currency code is incorrect in Magento").toBe("USD");
          expect(order.store_name, "Store name is incorrect in Magento").toBe("US Website\nUS Elsevier Health\nUS English");
          expect(storeId, "Store ID is incorrect in Magento").toBe(2);
          expect(order.payment.method, "Payment method is incorrect in Magento").toBe("ecapture");
          break;
      }
      console.log(`Magento Validation is Completed for store type: ${storeType}, country: ${countryName}`);
      break;

    case "Global":
      switch (countryName) {
        case "US":
          validateCommon();
          expect(order.status, "Order state is incorrect in Magento").toBe("processing");
          expect(order.status_histories[0].comment, "Exported to ORR status is incorrect in Magento").toBe("ORR: Order was successfully exported");
          expect(order.store_currency_code, "Store currency code is incorrect in Magento").toBe("USD");
          expect(order.store_name, "Store name is incorrect in Magento").toBe("US Website\nUS Store\nUS - English");
          expect(storeId, "Store ID is incorrect in Magento").toBe(4);
          expect(order.payment.method, "Payment method is incorrect in Magento").toBe("ecapture");
          break;
        case "GB":
          validateCommon();
          expect(order.status, "Order state is incorrect in Magento").toBe("processing");
          expect(order.status_histories[0].comment, "Exported to ORR status is incorrect in Magento").toBe("ORR: Order was successfully exported");
          expect(order.store_currency_code, "Store currency code is incorrect in Magento").toBe("GBP");
          expect(order.store_name, "Store name is incorrect in Magento").toBe("UK Website\nUK Store\nUK - English");
          expect(storeId, "Store ID is incorrect in Magento").toBe(3);
          expect(order.payment.method, "Payment method is incorrect in Magento").toBe("ecapture");
          break;  
        case "FR":
          validateCommon();
          expect(order.status, "Order state is incorrect in Magento").toBe("processing");
          expect(order.status_histories[0].comment, "Exported to ORR status is incorrect in Magento").toBe("ORR: Order was successfully exported");
          expect(order.store_currency_code, "Store currency code is incorrect in Magento").toBe("EUR");
          expect(order.store_name, "Store name is incorrect in Magento").toBe("EU Website\nEU Store\nEU - English");
          expect(storeId, "Store ID is incorrect in Magento").toBe(2);
          expect(order.payment.method, "Payment method is incorrect in Magento").toBe("ecapture");
          break;  
        case "AU":
          validateCommon();
          expect(order.status, "Order state is incorrect in Magento").toBe("processing");
          expect(order.status_histories[0].comment, "Exported to ORR status is incorrect in Magento").toBe("ORR: Order was successfully exported");
          expect(order.store_currency_code, "Store currency code is incorrect in Magento").toBe("AUD");
          expect(order.store_name, "Store name is incorrect in Magento").toBe("AU Website\nAU Store\nAU - English");
          expect(storeId, "Store ID is incorrect in Magento").toBe(7);
          expect(order.payment.method, "Payment method is incorrect in Magento").toBe("ecapture");
          break; 
        case "JP":
          validateCommon();
          expect(order.status, "Order state is incorrect in Magento").toBe("processing");
          expect(order.status_histories[0].comment, "Exported to ORR status is incorrect in Magento").toBe("ORR: Order was successfully exported");
          expect(order.store_currency_code, "Store currency code is incorrect in Magento").toBe("USD");
          expect(order.store_name, "Store name is incorrect in Magento").toBe("Japan Website\nJapan Store\nJapan - English");
          expect(storeId, "Store ID is incorrect in Magento").toBe(6);
          expect(order.payment.method, "Payment method is incorrect in Magento").toBe("ecapture");
          break; 
      }
      
      console.log(`Magento Validation is Completed for store type: ${storeType}, country: ${countryName}`);
      break;

    case "B2BAndD2R":
      switch (countryName) {
        case "US" :
        case "USD":
          validateCommon();
          expect(order.status, "Order state is incorrect in Magento").toBe("orr_processing");
          expect(order.store_currency_code, "Store currency code is incorrect in Magento").toBe("USD");
          expect(order.store_name, "Store name is incorrect in Magento").toBe("US Website\nEOP US\nEOP US Store");
          expect(storeId, "Store ID is incorrect in Magento").toBe(3);
          expect(order.payment.method, "Payment method is incorrect in Magento").toBe("ecapture");
          break;
        case "EUR":
          validateCommon();
          expect(order.status, "Order state is incorrect in Magento").toBe("orr_processing");
          expect(order.store_currency_code, "Store currency code is incorrect in Magento").toBe("EUR");
          expect(order.store_name, "Store name is incorrect in Magento").toBe("EU Website\nEOP EU\nEOP EU Store");
          expect(storeId, "Store ID is incorrect in Magento").toBe(4);
          expect(order.payment.method, "Payment method is incorrect in Magento").toBe("ecapture");
          break;
        case "GBP":
          validateCommon();
          expect(order.status, "Order state is incorrect in Magento").toBe("orr_processing");
          expect(order.store_currency_code, "Store currency code is incorrect in Magento").toBe("GBP");
          expect(order.store_name, "Store name is incorrect in Magento").toBe("UK Website\nEOP UK\nEOP UK Store");
          expect(storeId, "Store ID is incorrect in Magento").toBe(5);
          expect(order.payment.method, "Payment method is incorrect in Magento").toBe("ecapture");
          break;
      }
      console.log(`Magento Validation is Completed for store type: ${storeType}, country: ${countryName}`);
      break;
  }
}
