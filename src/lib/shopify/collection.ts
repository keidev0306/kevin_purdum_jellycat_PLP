import { shopifyFetch } from "./client";
import { COLLECTION_QUERY } from "./queries";
import type { CollectionQueryResponse, ShopifyProduct } from "./types";

interface FetchCollectionResult {
  title: string;
  products: ShopifyProduct[];
}

async function fetchSingleCollection(
  handle: string,
  productCount: number
): Promise<FetchCollectionResult | null> {
  const response = await shopifyFetch<CollectionQueryResponse>(
    COLLECTION_QUERY,
    { handle, first: productCount }
  );

  const collection = response.data.collection;
  if (!collection) return null;

  return {
    title: collection.title,
    products: collection.products.nodes,
  };
}

/**
 * Tries the given handle first. If not found (e.g. "frontpage" doesn't exist
 * in mock.shop), falls back through a list of known-good handles.
 */
export async function fetchCollection(
  handle: string,
  productCount = 24
): Promise<FetchCollectionResult> {
  const result = await fetchSingleCollection(handle, productCount);
  if (result) return result;

  const fallbacks = ["men", "featured", "women"];
  for (const fallback of fallbacks) {
    if (fallback === handle) continue;
    const fallbackResult = await fetchSingleCollection(fallback, productCount);
    if (fallbackResult) return fallbackResult;
  }

  throw new Error(
    `Collection "${handle}" not found and no fallback collections available`
  );
}
