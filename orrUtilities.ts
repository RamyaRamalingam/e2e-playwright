import { request, expect, type APIRequestContext } from "@playwright/test";
import { convertCurrency } from "./convertCurrency";

export const round2 = (value: number): number => parseFloat(value.toFixed(2));

function parseOrThrow(amount: string | number, label: string): number {
  const parsed = convertCurrency(amount);
  if (parsed === null) {
    throw new Error(
      `Could not parse ${label} ("${amount}") as a currency value. ` +
        `This is a malformed price scrape — fix the page object rather than letting the ` +
        `assertion silently compare against 0.`,
    );
  }
  return parsed;
}

export function money(amount: string | number | undefined, label: string): number {
  if (amount === undefined) {
    console.warn(`${label} was not provided; treating it as 0`);
    return 0;
  }
  if (typeof amount === "string" && amount.trim() === "") {
    console.warn(`${label} was an empty string; treating it as 0 - check the page locator`);
    return 0;
  }
  return parseOrThrow(amount, label);
}
export function optionalMoney(amount: string | number | undefined, label = "amount"): number {
  return amount === undefined ? 0 : parseOrThrow(amount, label);
}

export interface OrrOrderItem {
  qty: string | number;
  fulfillerName?: string;
}

export interface OrrOrderData {
  elsevierOrderNo: string;
  subtotalNetAmount: number;
  subtotalTaxAmount: number;
  totalGrossAmount: number;
  totalDiscountAmount: number;
  itemCount: number;
  customerEmail: string;
  status: string;
  currency?: string;
  shippingGrossAmount?: number;
  items?: OrrOrderItem[];
}

export interface OrrEvent {
  status?: string;
  source?: string;
  type?: string;
}

export async function withOrrContext<T>(
  baseURL: string,
  fn: (apiContext: APIRequestContext) => Promise<T>,
): Promise<T> {
  const apiContext = await request.newContext({ baseURL });
  try {
    return await fn(apiContext);
  } finally {
    await apiContext.dispose();
  }
}

export async function fetchOrrOrder(
  apiContext: APIRequestContext,
  orderNumber: string,
  { timeoutMs = 60_000, initialIntervalMs = 2_000, maxIntervalMs = 10_000 } = {},
): Promise<OrrOrderData> {
  const waitUntil = Date.now() + timeoutMs;
  let interval = initialIntervalMs;
  let attempt = 0;
  let response = await apiContext.get(`/orders/${orderNumber}`);

  while (response.status() === 404) {
    const remaining = waitUntil - Date.now();
    if (remaining <= 0) break;

    const wait = Math.min(interval, remaining);
    attempt++;
    console.log(
      `ORR order not yet available (status ${response.status()}), retrying in ${wait / 1000}s (attempt ${attempt})...`,
    );
    await new Promise((resolve) => setTimeout(resolve, wait));
    interval = Math.min(interval * 2, maxIntervalMs);
    response = await apiContext.get(`/orders/${orderNumber}`);
  }

  expect(response.status(), `Expected ORR order ${orderNumber} to be available`).toBe(200);
  return response.json();
}

export async function fetchOrrEvents(
  apiContext: APIRequestContext,
  orderNumber: string,
): Promise<OrrEvent[]> {
  const eventsResponse = await apiContext.get(`/orders/${orderNumber}/events`);
  expect(eventsResponse.status(), "Expected status code 200 from /events API").toBe(200);
  return eventsResponse.json();
}

export interface FieldCheck {
  label: string;
  actual: unknown;
  expected: unknown;
  money?: boolean;
}

export function assertFields(checks: readonly FieldCheck[]): void {
  for (const { label, actual, expected, money: isMoney } of checks) {
    if (expected === undefined) continue;
    const comparable =
      typeof actual === "number" &&
      !Number.isNaN(actual) &&
      typeof expected === "number" &&
      !Number.isNaN(expected);

    if (isMoney && comparable) {
      expect(actual, label).toBeCloseTo(expected, 2);
    } else {
      expect(actual, label).toBe(expected);
    }
  }
}
export function assertNoUnexpectedEventFailures(events: OrrEvent[]): void {
  const failures = events
    .map((event, index) => ({ event, index }))
    .slice(1)
    .filter(
      ({ event }) =>
        (event.status === "Failed" || event.status === "Error") &&
        (event.source !== "ORR Credit Check" || event.type !== "Credit Check"),
    )
    .map(
      ({ event, index }) =>
        `[${index}] Source = ${event.source}, Type = ${event.type}, Status = ${event.status}`,
    );

  if (failures.length > 0) {
    throw new Error(
      `Test failed due to ${failures.length} unexpected ORR Activity log error(s):\n  ${failures.join("\n  ")}`,
    );
  }
}
