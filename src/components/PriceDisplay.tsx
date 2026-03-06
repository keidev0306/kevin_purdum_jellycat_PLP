import { formatPrice } from "@/lib/utils/format";
import type { PriceRange } from "@/lib/models/product";

interface PriceDisplayProps {
  priceRange: PriceRange;
  activePrice?: { amount: number; currencyCode: string };
}

export function PriceDisplay({ priceRange, activePrice }: PriceDisplayProps) {
  const price = activePrice ?? {
    amount: priceRange.min,
    currencyCode: priceRange.currencyCode,
  };

  const showRange = !activePrice && priceRange.min !== priceRange.max;

  if (showRange) {
    return (
      <span className="shrink-0 text-sm font-bold text-warm-brown whitespace-nowrap">
        {formatPrice(priceRange.min, priceRange.currencyCode)}
        {" – "}
        {formatPrice(priceRange.max, priceRange.currencyCode)}
      </span>
    );
  }

  return (
    <span className="shrink-0 text-sm font-bold text-warm-brown whitespace-nowrap">
      {formatPrice(price.amount, price.currencyCode)}
    </span>
  );
}
