export function convertCurrency(amount: string | number): number | null {
  try {
    if (typeof amount === "number") {
      amount = amount.toString();
    }
    amount = amount.trim();
    if (!amount || amount === "0") {
      return 0;
    }
    amount = amount.replace(/[^\d.,]/g, "").trim();
    if (amount.includes(",") && amount.includes(".")) {
      if (amount.indexOf(",") < amount.indexOf(".")) {
        amount = amount.replace(/,/g, "");
      } else {
        amount = amount.replace(/\./g, "").replace(",", ".");
      }
    } else if (amount.includes(",")) {
      if (/^\d+,\d{2}$/.test(amount)) {
        amount = amount.replace(",", ".");
      } else {
        amount = amount.replace(/,/g, "");
      }
    }
    const parsed = parseFloat(amount);

    if (isNaN(parsed)) {
      console.error("Failed to parse currency value:", amount);
      return null;
    }
    if (parsed % 1 === 0) {
      return parsed;
    } else {
      return parseFloat(parsed.toFixed(2));
    }
  } catch (err) {
    console.error("Error parsing currency:", err);
    return null;
  }
}

export function getExpectedNextChargeDate(monthsToAdd: number): string {
  const date = new Date();
  date.setMonth(date.getMonth() + monthsToAdd);

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}