# Jellycat PLP (Headless Storefront)

This project is a small headless storefront prototype: a **product listing page (PLP)** driven by Shopify's Storefront API (using the public mock.shop sandbox).

## The basics implemented in this project

- Built a headless storefront prototype implementing a Product Listing Page (PLP) using Shopify's Storefront API via the public mock.shop sandbox.
- Implemented the application using Next.js App Router, enabling a clear server/client rendering boundary where most logic runs on the server.
- Designed a one-card-per-product variant representation model to display products with multiple variants without cluttering the product grid.
- Displayed color options as swatches and size options as chips for the selected color, allowing users to quickly view available and sold-out variants.
- Implemented support for multiple product states:
  - single variant products
  - fully sold-out products
  - mixed availability (some variants sold out)
  - products with multiple options (Color × Size).
- Built a server-side data layer that fetches GraphQL data from the Storefront API, normalizes it into a PLPProduct view model, and passes only required data to the client.
- Designed a GraphQL query strategy that retrieves product identity, options, variants, price range, and images needed for the listing page.
- Implemented client-side interactivity limited to variant selection (e.g., color swatch selection updating image, price, and size availability).
- Evaluated scalability and product-drop scenarios, proposing caching strategies (edge caching, short TTLs, GraphQL caching) and discussing trade-offs between performance and real-time availability accuracy.

---

## 1. Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

**Prereqs:** Node.js 18+

---

## 2. Why I built this with Next.js

This framework selection affects how clearly architectural decisions—such as data fetching, rendering boundaries, and component responsibilities—are expressed in the code.

I chose **Next.js App Router** for three reasons:

- **The server/client boundary is obvious.** Components are Server Components by default, and you only opt into client-side behavior when you mean it (`"use client"`). That's a great fit for a page where most of the work should happen on the server (fetching + shaping data), and only a small portion should be interactive (choosing a color).
- **A clean, single data path.** I can fetch the Storefront API in one place on the server, normalize it into a view model, and pass only what the UI needs. That keeps the PLP components simple and keeps raw Shopify response shapes out of the client.
- **A realistic baseline for caching and "drop" traffic.** Next.js' `fetch(..., { next: { revalidate }})` gives a concrete starting point for talking about staleness, revalidation, and trade-offs under load.

I seriously considered Hydrogen since it's Shopify-native. The reason I didn't use it here is that Hydrogen provides a lot of commerce primitives that would "choose for you" (or at least obscure) the exact decisions this exercise asks you to make and defend.

---

## 3. Variant expansion model (what you see on the PLP)

When a product has 3 sizes and 4 colors, there are 12 variants. The PLP has to show something that's useful at a glance without turning the grid into noise.

### What I chose

I chose **one card per product**, with variant information represented inside the card:

- **Color is a swatch row.** Color is the strongest visual cue on a PLP; it's also usually the axis that changes images. Clicking a swatch updates the image and the "active" price.
- **Size is a chip row for the active color.** Sizes are shown as compact chips (e.g., S, M, L, XL, or numeric shoe sizes). Chips are styled as available vs sold out.

This gives you a scan-friendly grid while still answering the questions a shopper typically has at list level: "What colors exist?" and "Are there sizes left in this color?"

### What I considered (and why I didn't do it)

- **One card per color:** Better for pure visual browsing, but it multiplies cards quickly. A 5-color product becomes 5 cards, and the PLP stops feeling like a list of products.
- **One card per variant:** It's the most explicit representation, but it doesn't scale. A single product can easily dominate the entire grid.

### How availability is handled (the required cases)

The implementation handles all four scenarios called out in the brief:

- **Single variant:** no swatches, no size chips; simple card.
- **Fully sold out:** "Sold out" overlay on the image; sizes and colors visually disabled.
- **Mixed availability:** some colors or sizes are available while others are sold out (chips show strikes; swatches dim).
- **Multiple options (Color × Size):** both axes are visible, and the size chips update when the selected color changes.

---

## 4. Query design (what I fetch, and what I leave out)

I treat the PLP as a "summary view," which means the query should be shallow enough to be efficient but deep enough to support the variant model.

### What I fetch

At list level I fetch:

- product identity: `id`, `title`, `handle`
- `options { name values }` so we know the available Color/Size dimensions
- `variants(first: 100)` with:
  - `availableForSale`
  - `selectedOptions` (Color/Size per variant)
  - `price`
  - `image` (so color changes can swap images)
- `priceRange` so a product can display a min–max range when needed
- a small `images(first: 1)` fallback

I intentionally fetch up to 100 variants because the exercise explicitly calls out multi-option matrices (e.g., 12 variants). This keeps the PLP logic deterministic without needing variant pagination.

### What I exclude (on purpose)

I excluded anything that wouldn't change the variant representation decision on a PLP:

- descriptions / body HTML
- promotions / compare-at pricing
- metafields
- pagination mechanics beyond `first: 24` for the scope of this exercise

### View model shaping

The raw GraphQL response is normalized server-side into a `PLPProduct` view model. The important part is that the UI doesn't have to understand Shopify's nested response shape:

- variants are grouped into `colorGroups[]`
- for each color group we compute:
  - whether the color is available at all
  - which sizes are available vs sold out
  - which image/price to show when that color is active

That view model is what gets serialized to the client.

---

## 5. Server / client boundary (where work happens)

This PLP is intentionally server-heavy and client-light.

### On the server

- call the Storefront API (GraphQL)
- normalize the response into a clean view model for the PLP
- inject the small fixture products for the missing sandbox edge cases
- sort the products into a friendlier order (tops → bottoms → shoes)

### On the client

The only real "state" on this page is which color swatch is selected inside a card. `ProductCard` is a Client Component for that reason. Swatch selection updates image/price/size chips immediately without another network request.

---

## 6. One trade-off I'd revisit in production

Right now, the PLP fetches variant-level detail for every product (`variants(first: 100)`). That's appropriate for this sandbox and the 24-product scope, but it won't scale well if the collection grows large.

In production, I'd likely move toward:

- Fetch only option definitions and `priceRange` at list level.
- Render the PLP quickly with minimal payload.
- Fetch variant-level availability on interaction (hover/click), or via a lightweight availability endpoint.
- Accept a small amount of staleness on the PLP while enforcing correctness at transactional steps (add-to-cart / checkout).

---

## 7. Drop scenario

**How the page holds up at 100× traffic and what I'd change:** As-is, the PLP would degrade under a 100× spike: availability would be stale, origin/API load would rise, and revalidation could thundering-herd. I'd add edge caching with short TTLs, cache GraphQL responses briefly, and optionally poll availability for hot SKUs; I'd also add a clear "Updated X seconds ago" (or "Availability may change") so users understand staleness. The trade-off would be **performance over PLP-level accuracy**—correctness enforced at add-to-cart/checkout.

In a drop, the two competing goals are:

- **Performance:** keep the PLP fast under 100× traffic.
- **Accuracy:** keep availability as fresh as possible while stock is being claimed.

### What breaks or degrades in the current implementation

- **Availability freshness:** the page uses revalidation and can be stale for short windows. Under a drop, that window becomes noticeable.
- **Origin pressure:** a burst of traffic can increase Storefront API calls (especially if revalidation happens too aggressively).
- **Thundering herd:** many requests can try to revalidate the same resource at once.

### What I would cache (and how I'd communicate staleness)

If this were a real drop, I'd cache at multiple layers:

- **HTML at the edge/CDN:** short TTL (e.g., 10–30s) with stale-while-revalidate behavior.
- **GraphQL responses on the server:** very short TTL (e.g., 5–10s) to reduce repeated origin calls during spikes.
- **Client-side availability checks (optional):** for a small subset of "hot" products, poll a lightweight endpoint that only returns `availableForSale` flags.

To communicate staleness, I'd keep it simple and honest: a small "Updated X seconds ago" indicator or a subtle "Availability may change during drop" notice, and then enforce truth at add-to-cart.

### Pre-launch → live transition

- **Pre-launch:** serve a "Coming soon" state (fully cacheable) with a hard launch time.
- **Launch:** invalidate edge caches, reduce TTLs, and enable the lightweight availability checks.
- **Post-drop:** once stock stabilizes, relax TTLs back to normal browsing values.

### Explicit trade-off

During a drop, I would **choose performance over perfect PLP accuracy**. The PLP can be slightly stale; the transactional moment (add-to-cart/checkout) must be correct. That trade-off keeps the site responsive for everyone while still preventing oversells.

---

## 8. Additional decisions & one known weakness

**Decisions:** Query design is owned end-to-end: list-level fetch (product + options + variants) is defined in one place, normalized server-side into a `PLPProduct` view model, and only that shape is passed to the client. The server data layer (loader/page) calls the Storefront API, normalizes the response, and injects fixture products for edge cases; the client receives a clean view model. The core representation choice is one card per product with in-card color swatches and size chips, handling single-variant, fully sold-out, mixed availability, and multiple options (e.g. Color × Size) as required.

**Known weakness:** Variant-level data is fetched for every product at list level (`variants(first: 100)`). With more time, I'd move to a lighter list payload (options + priceRange only) and load variant availability on demand or via a dedicated availability endpoint, accepting slight PLP staleness for better scalability and drop resilience.
