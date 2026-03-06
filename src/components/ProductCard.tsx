"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { PLPProduct } from "@/lib/models/product";
import { ColorSwatch } from "./ColorSwatch";
import { SizeChip } from "./SizeChip";
import { PriceDisplay } from "./PriceDisplay";

interface ProductCardProps {
  product: PLPProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const [activeColorIndex, setActiveColorIndex] = useState(() => {
    const firstAvailable = product.colorGroups.findIndex(
      (g) => g.availableForSale
    );
    return firstAvailable >= 0 ? firstAvailable : 0;
  });

  const [activeSize, setActiveSize] = useState<string | null>(null);

  const activeGroup = product.colorGroups[activeColorIndex];
  const showSwatches =
    product.colorGroups.length > 1 ||
    (product.colorGroups.length === 1 &&
      product.colorGroups[0].color !== "Default");

  const showSizes = activeGroup && activeGroup.allSizes.length > 0;
  const displayImage = activeGroup?.image ?? product.defaultImage;

  const isSelectedSizeSoldOut =
    product.availableForSale &&
    !!activeGroup &&
    !!activeSize &&
    !activeGroup.availableSizes.includes(activeSize);

  useEffect(() => {
    if (!activeGroup || activeGroup.allSizes.length === 0) {
      setActiveSize(null);
      return;
    }

    const defaultSize =
      activeGroup.availableSizes[0] ?? activeGroup.allSizes[0] ?? null;
    setActiveSize(defaultSize);
  }, [activeColorIndex, product.id, activeGroup]);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-warm-brown/[0.04] transition-all duration-300 hover:shadow-lg hover:shadow-warm-brown/10 hover:-translate-y-1">
      {/* Image */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-cream-dark">
        {displayImage ? (
          <Image
            src={displayImage.url}
            alt={displayImage.altText ?? product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-warm-brown-light/30">
            <svg className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={0.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
            </svg>
          </div>
        )}

        {/* Sold out overlay */}
        {(!product.availableForSale || isSelectedSizeSoldOut) && (
          <div className="absolute inset-0 flex items-center justify-center bg-cream/70 backdrop-blur-[2px]">
            <span className="rounded-full bg-warm-brown px-5 py-2 text-xs font-semibold uppercase tracking-wider text-cream">
              Sold out
            </span>
          </div>
        )}

      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        {/* Title + Price row */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[15px] font-semibold leading-tight text-warm-brown line-clamp-2">
            {product.title}
          </h3>
          <PriceDisplay
            priceRange={product.priceRange}
            activePrice={activeGroup ? activeGroup.price : undefined}
          />
        </div>

        {/* Size chips — shows per-size availability for the active color */}
        {showSizes && activeGroup && (
          <div className="flex flex-wrap gap-1">
            {activeGroup.allSizes.map((size) => (
              <SizeChip
                key={size}
                size={size}
                available={activeGroup.availableSizes.includes(size)}
                isActive={size === activeSize}
                onClick={() => setActiveSize(size)}
              />
            ))}
          </div>
        )}

        {/* Color swatches */}
        {showSwatches && (
          <div className="mt-auto flex items-center gap-2 pt-2 border-t border-cream-dark">
            <div className="flex items-center gap-1.5">
              {product.colorGroups.map((group, i) => (
                <ColorSwatch
                  key={group.color}
                  color={group.color}
                  isActive={i === activeColorIndex}
                  availableForSale={group.availableForSale}
                  onClick={() => setActiveColorIndex(i)}
                />
              ))}
            </div>
            {product.colorGroups.length > 1 && (
              <span className="text-xs text-warm-brown-light/70">
                {product.colorGroups.length} colors
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
