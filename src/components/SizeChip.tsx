import { abbreviateSize } from "@/lib/utils/sizes";

interface SizeChipProps {
  size: string;
  available: boolean;
  isActive: boolean;
  onClick: () => void;
}

export function SizeChip({ size, available, isActive, onClick }: SizeChipProps) {
  const label = abbreviateSize(size);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      title={`${size}${available ? "" : " — sold out"}`}
      className={`
        inline-flex items-center justify-center rounded-md px-2 py-0.5
        text-[11px] font-medium leading-tight transition-colors min-w-[28px]
        ${
          isActive
            ? "bg-warm-brown text-cream shadow-sm"
            : available
              ? "bg-cream-dark text-warm-brown hover:bg-cream"
              : "bg-cream-dark/50 text-warm-brown-light/40 line-through cursor-default"
        }
      `}
    >
      {label}
    </button>
  );
}
