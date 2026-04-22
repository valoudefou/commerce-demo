# SEARCH.md

This file documents how AB Tasty search currently works in this project.

## Scope

This covers:
- Header product search
- Header autocomplete
- Search filters
- Vendor scoping
- Server fallback behavior when AB Tasty returns no vendor hits

Primary implementation files:
- `components/NavigationBar.vue`
- `server/api/abtasty-search.get.ts`
- `server/utils/vendors.ts`

## Endpoints

### Product search used by the site

The frontend does not call AB Tasty search directly. It calls the local proxy:

- `GET /api/abtasty-search`

That proxy then calls:

- `https://search-api.abtasty.com/search`

### Autocomplete used by the site

Autocomplete is called directly from the client:

- `https://search-api.abtasty.com/autocomplete`

with:
- `client_id=47c5c9b4ee0a19c9859f47734c1e8200`

### Search index

The current AB Tasty search index is:

- `47c5c9b4ee0a19c9859f47734c1e8200_Catalog`

## Header Search Flow

The header search lives in `components/NavigationBar.vue`.

Behavior:
- Opening the search overlay before typing shows the shared homepage AB Tasty recommendations carousel.
- Queries shorter than 2 characters do not trigger product search requests.
- Search requests are sent only when the query has at least 2 characters.
- Search is debounced by 300ms.
- The client calls `/api/abtasty-search` with `cache: 'no-store'`.
- Infinite scroll loads more pages through the same endpoint.

Current query params sent by the frontend:
- `text`
- `page`
- `hitsPerPage`
- repeated `color`
- repeated `material`
- repeated `category`
- `priceMin`
- `priceMax`

The client does not currently send:
- `brand`
- `size`
- `sort`
- `rankingScoreThreshold`
- `semanticRatio`

## Autocomplete Flow

Autocomplete also lives in `components/NavigationBar.vue`.

Request shape:
- `GET https://search-api.abtasty.com/autocomplete`
- `client_id=47c5c9b4ee0a19c9859f47734c1e8200`
- `query=<typed text>`
- `hits_per_page=6`

Behavior:
- Triggered while typing in the header search input.
- Latest successful suggestions are persisted in `localStorage`.
- Storage key:
  - `header-search-autocomplete-suggestions`
- Persisted suggestions are restored:
  - on mount
  - when reopening the search overlay with an empty query
  - after clearing search
- Suggestions stay visible even when product results are displayed.
- When the query is empty or shorter than 2 characters, the overlay still shows the homepage recommendations carousel beneath any visible suggestion chips.

## AB Tasty Search Request Format

The server proxy uses AB Tasty Search API query parameters, not JSON POST.

Current upstream request shape:

```text
GET https://search-api.abtasty.com/search
  ?index=47c5c9b4ee0a19c9859f47734c1e8200_Catalog
  &text=<query>
  &page=<0-indexed page>
  &hitsPerPage=<count>
  &filters[category_id][]=...
  &filters[color][]=...
  &filters[material][]=...
  &filters[price][0][operator]=...
  &filters[price][0][value]=...
```

Serialization rules in the current implementation:
- categories use `filters[category_id][]`
- colors use `filters[color][]`
- materials use `filters[material][]`
- price ranges use indexed bracket notation

Current price operators:
- min price uses `>`
- max price uses `<`

## Vendor Scoping

Vendor selection comes from `server/utils/vendors.ts`.

Current behavior:
- The proxy reads the selected vendor from the current vendor selection logic, typically the `abt_vendor` cookie.
- A manual `vendor` query param can override that.
- `skipVendor=true` disables vendor scoping.

Important:
- Vendor is not currently sent upstream to AB Tasty as a search filter.
- Instead, AB Tasty results are filtered locally after the upstream response by comparing the hit vendor with the selected vendor.

This means vendor enforcement is done inside `server/api/abtasty-search.get.ts`, not by AB Tasty itself.

## Current Filters

The active header search filters are:
- Categories
- Colors
- Materials
- Price

Removed filters:
- Brand
- Size

UI behavior:
- Categories are multi-select.
- Colors are multi-select.
- Materials are multi-select.
- Price is a range slider.
- There is a `Clear all` action that resets all filters without clearing the search query.

## How Filter Options Are Built

Filter options are built in `components/NavigationBar.vue`.

### Categories

Category options come from:
- normalized hit categories
- selected category values are preserved in the option list

### Colors

Color options come from:
- `facets.color.values`
- fallback to `hit.color` and `hit.colors` only if facets are missing

### Materials

Material options come from:
- `hit.material`
- `hit.materials`
- fallback to `facets.material.values` if needed

## Fallback Behavior

If AB Tasty returns zero hits after vendor scoping, the server falls back to the vendor product API:

- `/vendors/<vendor>/products`

This fallback is important for vendors like `CARTIER`, where AB Tasty often returns zero vendor-scoped hits for a text query.

Current fallback request behavior:
- includes `limit`
- includes `q` when the query is not `*`
- includes `categoryId` only for the first selected category
- includes `includeRaw=true`

### Fallback hit mapping

Fallback products are mapped into search hits with:
- `id`
- `name`
- `img_link`
- `link`
- `price`
- `price_before_discount`
- `discountPercentage`
- `sku`
- `size`
- `brand`
- `vendor`
- `category_id`
- `categories_ids`
- derived `colors`
- derived `materials`

### Derived colors and materials

When fallback products do not have explicit AB Tasty facets, the server derives:
- `colors` from product description and highlights
- `materials` from product description and highlights

These values are extracted with regex pattern matching in `server/api/abtasty-search.get.ts`.

### Fallback filtering

Fallback results are currently filtered locally by:
- selected colors
- selected materials
- selected categories
- price min/max

This is required because the visible result set for vendor-scoped searches often comes from the fallback endpoint, not directly from AB Tasty.

## Search Overlay Recommendation States

The header search overlay currently has two recommendation-driven states:

- Before the user enters a valid search query, it renders the shared homepage `RecommendationsCarousel` fed by the AB Tasty homepage recommendation source.
- If the user enters a valid search query and no product hits are returned, the overlay shows the separate no-results recommendation grid populated from the homepage recommendation source.

Current UI details:

- The empty overlay state is recommendation-driven, not a static placeholder.
- The shared `RecommendationsCarousel` no longer shows its heading row or Prev/Next buttons.

## Caching

Caching for `/api/abtasty-search` is intentionally disabled.

Current anti-cache measures:
- server response headers set:
  - `Cache-Control: private, no-store, max-age=0`
  - `Pragma: no-cache`
  - `Expires: 0`
- frontend uses:
  - `fetch(..., { cache: 'no-store' })`

## Known Current Constraints

- Vendor filtering is enforced locally, not upstream in AB Tasty.
- Category filtering uses `category_id` because that is the filterable field that works with the current index.
- AB Tasty may return zero hits for valid text queries once vendor scoping is applied.
- In those cases, the UI depends on the vendor fallback path.
- Color and material filtering quality depends partly on regex-derived values in the fallback path.

## Minimal Examples

### Simplest AB Tasty search request

```bash
curl -G 'https://search-api.abtasty.com/search' \
  --data-urlencode 'index=47c5c9b4ee0a19c9859f47734c1e8200_Catalog' \
  --data-urlencode 'text=wa'
```

### Autocomplete request used by the site

```bash
curl -G 'https://search-api.abtasty.com/autocomplete' \
  --data-urlencode 'client_id=47c5c9b4ee0a19c9859f47734c1e8200' \
  --data-urlencode 'query=wa' \
  --data-urlencode 'hits_per_page=6'
```

### Local proxy search example

```bash
curl -G 'http://localhost:3000/api/abtasty-search' \
  --data-urlencode 'text=bag' \
  --data-urlencode 'page=0' \
  --data-urlencode 'hitsPerPage=24' \
  --data-urlencode 'color=Gold' \
  --data-urlencode 'material=Calfskin' \
  --data-urlencode 'category=Bag'
```

## Maintenance Rule

Update this file only after the user confirms the search behavior is correct or behaving as expected.

Do not use this file to document temporary, in-progress, or unverified search behavior.
