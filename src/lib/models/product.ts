import type { ShopifyImage, ShopifyProduct } from "../shopify/types";


// View Model: what the PLP components receive


export interface PLPProduct {
  id: string;
  title: string;
  handle: string;
  colorGroups: ColorGroup[];
  defaultImage: ShopifyImage | null;
  priceRange: PriceRange;
  availableForSale: boolean;
  totalVariantCount: number;
  options: { name: string; values: string[] }[];
}

export interface ColorGroup {
  color: string;
  image: ShopifyImage | null;
  availableForSale: boolean;
  availableSizes: string[];
  soldOutSizes: string[];
  allSizes: string[];
  price: { amount: number; currencyCode: string };
}

export interface PriceRange {
  min: number;
  max: number;
  currencyCode: string;
}

function shouldFilterColorForProduct(raw: ShopifyProduct): boolean {
  const title = raw.title.toLowerCase();
  const handle = raw.handle.toLowerCase();

  if (title.includes("hoodie") || handle.includes("hoodie")) return true;
  if (title.includes("men's t-shirt") || handle.includes("mens-t-shirt")) {
    return true;
  }
  if (title.includes("amuseable avocado") || handle.includes("amuseable-avocado")) {
    return true;
  }
  if (title.includes("bashful fox") || handle.includes("bashful-fox")) {
    return true;
  }

   // Newly requested products: color-only filtering
  if (title.includes("men's crewneck") || handle.includes("mens-crewneck")) {
    return true;
  }
  if (title.includes("sweatpants") || handle.includes("sweatpants")) {
    return true;
  }
  if (title.includes("shorts") || handle.includes("shorts")) {
    return true;
  }
  if (title.includes("canvas sneakers") || handle.includes("canvas-sneakers")) {
    return true;
  }

  return false;
}

function shouldFilterSizeForProduct(raw: ShopifyProduct): boolean {
  const title = raw.title.toLowerCase();
  const handle = raw.handle.toLowerCase();

  if (title.includes("hoodie") || handle.includes("hoodie")) return true;
  if (title.includes("men's t-shirt") || handle.includes("mens-t-shirt")) {
    return true;
  }
  if (title.includes("amuseable avocado") || handle.includes("amuseable-avocado")) {
    return true;
  }
  if (title.includes("bashful fox") || handle.includes("bashful-fox")) {
    return true;
  }

  return false;
}

function shouldRemoveColor(color: string, raw: ShopifyProduct): boolean {
  if (!shouldFilterColorForProduct(raw)) return false;
  return color.trim().toLowerCase() === "red";
}

function shouldRemoveSize(size: string, raw: ShopifyProduct): boolean {
  if (!shouldFilterSizeForProduct(raw)) return false;
  const trimmed = size.trim();
  return trimmed.toLowerCase() === "small" || trimmed.toUpperCase() === "S";
}


// Transformation: ShopifyProduct → PLPProduct


export function normalizeProduct(raw: ShopifyProduct): PLPProduct {
  const variants = raw.variants.nodes;
  const hasColor = raw.options.some((o) => o.name === "Color");
  const hasSize = raw.options.some((o) => o.name === "Size");

  const colorGroups: ColorGroup[] = [];

  if (hasColor) {
    const colorValues =
      raw.options.find((o) => o.name === "Color")?.values ?? [];
    const visibleColorValues = colorValues.filter(
      (c) => !shouldRemoveColor(c, raw)
    );

    for (const color of visibleColorValues) {
      const colorVariants = variants.filter((v) =>
        v.selectedOptions.some((o) => o.name === "Color" && o.value === color)
      );

      if (colorVariants.length === 0) continue;

      const availableSizes = colorVariants
        .filter((v) => v.availableForSale)
        .map(
          (v) =>
            v.selectedOptions.find((o) => o.name === "Size")?.value ?? "One Size"
        )
        .filter((s) => !shouldRemoveSize(s, raw));

      const soldOutSizes = colorVariants
        .filter((v) => !v.availableForSale)
        .map(
          (v) =>
            v.selectedOptions.find((o) => o.name === "Size")?.value ?? "One Size"
        )
        .filter((s) => !shouldRemoveSize(s, raw));

      const allSizes = colorVariants
        .map(
          (v) =>
            v.selectedOptions.find((o) => o.name === "Size")?.value ?? "One Size"
        )
        .filter((s) => !shouldRemoveSize(s, raw));

      const representativeVariant = colorVariants[0];

      colorGroups.push({
        color,
        image: representativeVariant.image,
        availableForSale: colorVariants.some((v) => v.availableForSale),
        availableSizes,
        soldOutSizes,
        allSizes,
        price: {
          amount: parseFloat(representativeVariant.price.amount),
          currencyCode: representativeVariant.price.currencyCode,
        },
      });
    }
  } else if (hasSize) {
    // Size only, no color — treat as single group
    colorGroups.push({
      color: "Default",
      image: variants[0]?.image ?? null,
      availableForSale: variants.some((v) => v.availableForSale),
      availableSizes: variants
        .filter((v) => v.availableForSale)
        .map(
          (v) =>
            v.selectedOptions.find((o) => o.name === "Size")?.value ?? "One Size"
        )
        .filter((s) => !shouldRemoveSize(s, raw)),
      soldOutSizes: variants
        .filter((v) => !v.availableForSale)
        .map(
          (v) =>
            v.selectedOptions.find((o) => o.name === "Size")?.value ?? "One Size"
        )
        .filter((s) => !shouldRemoveSize(s, raw)),
      allSizes: variants
        .map(
          (v) =>
            v.selectedOptions.find((o) => o.name === "Size")?.value ?? "One Size"
        )
        .filter((s) => !shouldRemoveSize(s, raw)),
      price: {
        amount: parseFloat(variants[0]?.price.amount ?? "0"),
        currencyCode: variants[0]?.price.currencyCode ?? "USD",
      },
    });
  } else {
    // Single variant or unknown options
    colorGroups.push({
      color: "Default",
      image: variants[0]?.image ?? null,
      availableForSale: variants.some((v) => v.availableForSale),
      availableSizes: [],
      soldOutSizes: [],
      allSizes: [],
      price: {
        amount: parseFloat(variants[0]?.price.amount ?? "0"),
        currencyCode: variants[0]?.price.currencyCode ?? "USD",
      },
    });
  }

  return {
    id: raw.id,
    title: raw.title,
    handle: raw.handle,
    colorGroups,
    defaultImage: raw.images.nodes[0] ?? variants[0]?.image ?? null,
    priceRange: {
      min: parseFloat(raw.priceRange.minVariantPrice.amount),
      max: parseFloat(raw.priceRange.maxVariantPrice.amount),
      currencyCode: raw.priceRange.minVariantPrice.currencyCode,
    },
    availableForSale: variants.some((v) => v.availableForSale),
    totalVariantCount: variants.length,
    options: raw.options,
  };
}

export function normalizeProducts(raw: ShopifyProduct[]): PLPProduct[] {
  return raw.map(normalizeProduct);
}


// Simulated edge-case products

// mock.shop has no single-variant or fully sold-out products.
// These inject synthetic cards into the grid so every required scenario
// is exercised with real rendering code, not just untested branches.

export function buildEdgeCaseProducts(base: PLPProduct): PLPProduct[] {
  const singleVariant: PLPProduct = {
    ...base,
    id: "edge-single-variant",
    title: "Bashful Bunny",
    handle: "bashful-bunny",
    colorGroups: [
      {
        color: "Default",
        image: base.colorGroups[0]?.image ?? null,
        availableForSale: true,
        availableSizes: [],
        soldOutSizes: [],
        allSizes: [],
        price: { amount: 25, currencyCode: "USD" },
      },
    ],
    priceRange: { min: 25, max: 25, currencyCode: "USD" },
    availableForSale: true,
    totalVariantCount: 1,
    options: [],
  };

  const fullySoldOut: PLPProduct = {
    ...base,
    id: "edge-sold-out",
    title: "Amuseable Avocado",
    handle: "amuseable-avocado",
    colorGroups: base.colorGroups.map((g) => ({
      ...g,
      availableForSale: false,
      availableSizes: [],
      soldOutSizes: g.allSizes,
    })),
    availableForSale: false,
  };

  const mixedAvailability: PLPProduct = {
    ...base,
    id: "edge-mixed",
    title: "Bashful Fox",
    handle: "bashful-fox",
    colorGroups: base.colorGroups.map((g, i) => {
      if (i === 0) return { ...g, availableForSale: true };
      if (i === 1)
        return {
          ...g,
          availableForSale: true,
          availableSizes: g.allSizes.slice(0, 2),
          soldOutSizes: g.allSizes.slice(2),
        };
      if (i === 2)
        return {
          ...g,
          availableForSale: false,
          availableSizes: [],
          soldOutSizes: g.allSizes,
        };
      return g;
    }),
    availableForSale: true,
  };

  return [singleVariant, fullySoldOut, mixedAvailability];
}
