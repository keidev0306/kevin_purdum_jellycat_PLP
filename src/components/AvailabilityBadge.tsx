interface AvailabilityBadgeProps {
  availableForSale: boolean;
  availableSizeCount: number;
  totalSizeCount: number;
}

export function AvailabilityBadge({
  availableForSale,
  availableSizeCount,
  totalSizeCount,
}: AvailabilityBadgeProps) {
  if (!availableForSale) {
    return (
      <span className="inline-flex items-center rounded-full bg-warm-brown/80 px-2.5 py-1 text-[11px] font-semibold text-cream backdrop-blur-sm">
        Sold out
      </span>
    );
  }

  if (totalSizeCount > 0 && availableSizeCount < totalSizeCount) {
    return (
      <span className="inline-flex items-center rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-warm-brown shadow-sm backdrop-blur-sm">
        Limited sizes
      </span>
    );
  }

  return null;
}
