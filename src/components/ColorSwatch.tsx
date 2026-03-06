"use client";

import { getColorHex } from "@/lib/utils/colors";

interface ColorSwatchProps {
  color: string;
  isActive: boolean;
  availableForSale: boolean;
  onClick: () => void;
}

export function ColorSwatch({
  color,
  isActive,
  availableForSale,
  onClick,
}: ColorSwatchProps) {
  const hex = getColorHex(color);

  return (
    <button
      type="button"
      onClick={onClick}
      title={`${color}${availableForSale ? "" : " (Sold out)"}`}
      aria-label={`${color}${availableForSale ? "" : " — sold out"}`}
      aria-pressed={isActive}
      className={`
        relative h-7 w-7 rounded-full transition-all duration-150 cursor-pointer
        ${isActive
          ? "ring-2 ring-warm-brown ring-offset-2 ring-offset-white scale-110"
          : "ring-1 ring-warm-brown/10 hover:ring-warm-brown/40 hover:scale-105"}
        ${!availableForSale ? "opacity-30 grayscale" : ""}
      `}
    >
      {hex ? (
        <span
          className="absolute inset-0 rounded-full shadow-inner"
          style={{ backgroundColor: hex }}
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-cream-dark text-[10px] font-bold text-warm-brown-light">
          {color[0]}
        </span>
      )}
      {!availableForSale && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="block h-[1.5px] w-full rotate-45 bg-white rounded-full" />
        </span>
      )}
    </button>
  );
}
