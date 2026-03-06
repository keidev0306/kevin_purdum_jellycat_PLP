const DISPLAY_CURRENCY = "USD";

const currencyFormatters = new Map<string, Intl.NumberFormat>();

function getFormatter(currencyCode: string): Intl.NumberFormat {
  if (!currencyFormatters.has(currencyCode)) {
    currencyFormatters.set(
      currencyCode,
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currencyCode,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })
    );
  }
  return currencyFormatters.get(currencyCode)!;
}

export function formatPrice(amount: number, _currencyCode: string): string {
  return getFormatter(DISPLAY_CURRENCY).format(amount);
}
