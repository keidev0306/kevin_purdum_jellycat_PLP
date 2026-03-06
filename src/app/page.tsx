import { fetchCollection } from "@/lib/shopify/collection";
import {
  normalizeProducts,
  buildEdgeCaseProducts,
  type PLPProduct,
} from "@/lib/models/product";
import { ProductGrid } from "@/components/ProductGrid";

const COLLECTION_HANDLE = "frontpage";

const CATEGORY_ORDER: [string, RegExp][] = [
  ["tops", /hoodie|t-shirt|crewneck|sweater|jacket|shirt|polo|tank/i],
  ["bottoms", /sweatpants|shorts|pants|jeans|jogger|trouser/i],
  ["shoes", /sneaker|runner|shoe|boot|loafer|sandal|canvas/i],
];

function getCategoryRank(product: PLPProduct): number {
  for (let i = 0; i < CATEGORY_ORDER.length; i++) {
    if (CATEGORY_ORDER[i][1].test(product.title)) return i;
  }
  // Edge-case products use clothing images → sort with tops
  if (product.id.startsWith("edge-")) return 0;
  return CATEGORY_ORDER.length;
}

function sortByCategory(products: PLPProduct[]): PLPProduct[] {
  return [...products].sort(
    (a, b) => getCategoryRank(a) - getCategoryRank(b)
  );
}

export default async function PLPPage() {
  const { title, products: rawProducts } =
    await fetchCollection(COLLECTION_HANDLE);

  const normalized = normalizeProducts(rawProducts);
  const products = normalized.filter(
    (p) => p.title !== "Gray Runners" && p.handle !== "gray-runners"
  );

  const multiOptionProduct = products.find((p) => p.colorGroups.length > 1);
  const edgeCaseProducts = multiOptionProduct
    ? buildEdgeCaseProducts(multiOptionProduct)
    : [];

  const allProducts = sortByCategory([...products, ...edgeCaseProducts]);

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="border-b border-warm-peach/30 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl" role="img" aria-label="Jellycat">
                🧸
              </span>
              <h1 className="text-xl font-bold tracking-tight text-warm-brown">
                Jellycat
              </h1>
            </div>
            <div className="flex items-center gap-6 text-sm text-warm-brown-light">
              <span className="hidden sm:inline">New Arrival</span>
              <span className="hidden sm:inline">Characters</span>
              <span>Shop All</span>
            </div>
          </nav>
        </div>
      </header>

      {/* PLP Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-10">
          <h2 className="text-3xl font-bold tracking-tight text-warm-brown">
            {title}
          </h2>
          <p className="mt-1.5 text-sm text-warm-brown-light">
            {allProducts.length}{" "}
            {allProducts.length === 1 ? "product" : "products"}
          </p>
        </div>

        <ProductGrid products={allProducts} />
      </main>

      {/* Footer */}
      <footer className="border-t border-warm-peach/30 bg-white/60">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-center text-xs text-warm-brown-light">
            © {new Date().getFullYear()} Jellycat, Published by KEVIN
          </p>
        </div>
      </footer>
    </div>
  );
}
