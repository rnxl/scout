# Scout

A static price monitor for Amazon, Best Buy, Walmart and Target. Open `index.html` directly or upload that file to static hosting. No Node.js process or app server is needed at runtime.

Choose stores, enter up to eight comma-separated search terms, set a minimum discount and save. Checks start on page load and are scheduled every 60 seconds while the page is open. Browsers can suspend inactive tabs, and long checks can delay the next cycle. Checks never overlap. Each visitor runs their own searches. Browser notifications need permission and a supported secure context.

Both Deals and All products show the highest current price first, then work down to the lowest price.

Prices, settings and up to 120 observations per product are stored in this browser when storage is available. Previous Amazon settings/history migrate automatically. Store histories are separate so matching product IDs at different stores do not affect each other's comparisons. A reference/list price is not necessarily a normal selling price; a flagged price drop is not proof of an error. Confirm seller, condition, shipping and final price at the store. Old items retain their last checked time.

## Store connections

- Amazon reads the first public search results page.
- Best Buy reads the public search page and its streamed product data. Some result cards do not include a readable price, so they are omitted.
- Walmart fetches public TV, computer and headphone category pages and matches their product titles against the search terms. For example, `Samsung TV` matches Samsung titles containing TV or television. Each category is fetched once per scan even if several searches use it. This covers the listings included on those pages, not Walmart's entire catalog. Other terms try the regular search page, which can return a Robot or human verification page. Categories load independently, and a partially blocked scan keeps the prices it successfully read. Walmart cards label their category source. The native browser validation read 133 Walmart prices across the three default searches.
- Target uses the public storefront configuration and its product-search endpoint. Its anonymous storefront visitor identifier is forwarded through the relay, without account cookies. You approved testing that route during setup. Target results show the pricing store number. Leave the optional store field blank to use the store supplied by Target, or enter a Target store number.

Public retailer URLs and Target's anonymous storefront identifier go through the third-party cors.dev relay. Retailers and the relay may block requests, rate limit, change their formats or return region-dependent prices. Per-store status distinguishes successful, partial, blocked and unavailable checks. These are experimental connections without uptime guarantees.

## Development verification

The runtime has no package dependencies. Local tests use linkedom, installed only under `.qa`:

```
npm install --prefix .qa --no-save --package-lock=false linkedom
node tests/retailers.cjs
node tests/walmart.cjs
```

The test fixtures are sanitized excerpts of captured public responses or explicitly synthetic examples. They do not establish ongoing live availability.
