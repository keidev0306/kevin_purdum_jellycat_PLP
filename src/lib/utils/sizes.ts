const SIZE_ABBREVIATIONS: Record<string, string> = {
  "XX-Small": "XXS",
  "X-Small": "XS",
  Small: "S",
  Medium: "M",
  Large: "L",
  "X-Large": "XL",
  "XX-Large": "XXL",
  "XXX-Large": "3XL",
  "One Size": "OS",
};

export function abbreviateSize(size: string): string {
  return SIZE_ABBREVIATIONS[size] ?? size;
}
