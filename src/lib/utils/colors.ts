/**
 * Maps color names from the Storefront API to CSS-renderable values.
 * Falls back to a neutral swatch with the color initial for unmapped names.
 */
const COLOR_MAP: Record<string, string> = {
  // Neutrals
  Black: "#1a1a1a",
  White: "#ffffff",
  Gray: "#9ca3af",
  Grey: "#9ca3af",

  // Warm
  Red: "#6e3f46",
  Orange: "#ea580c",
  Yellow: "#eab308",
  Pink: "#ec4899",
  Rose: "#f43f5e",
  Coral: "#f97171",

  // Cool
  Blue: "#2563eb",
  Navy: "#1e3a5f",
  Ocean: "#548081",
  Teal: "#0d9488",
  Cyan: "#06b6d4",
  Purple: "#53517c",
  Violet: "#7c3aed",
  Indigo: "#6366f1",
  Lavender: "#a78bfa",

  // Earth
  Green: "#508061",
  Olive: "#695c4c",
  Brown: "#92400e",
  Tan: "#d2b48c",
  Beige: "#f5f5dc",
  Cream: "#fffdd0",
  Clay: "#b66a50",

  // Metallic
  Gold: "#d4a017",
  Silver: "#c0c0c0",
};

export function getColorHex(colorName: string): string | null {
  return COLOR_MAP[colorName] ?? null;
}
