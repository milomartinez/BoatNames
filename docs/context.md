# BoatNames Project Context

> **Maintenance rule:** keep this file updated after every interaction in this project (Claude: always append to "Conversation History" and fix stale sections).

## Current State (2026-12-06)
- App fetches products from **`/wp-json/boatnames/v1/products`** (App.vue:113), served by the WPCode snippet `src/wp_phps/wpcode-snippet-final.php`.
- Cart total from `/wp-json/boatnames/v1/cart-total` (App.vue, add2cartbtns.vue, add2cartstripe.vue).
- Debug: `/wp-json/boatnames/v1/debug/product/<id>` shows type/status/categories/variations.
- Local JSON `../src/assets/data/designproduct_example.json`: 7 products (boatname 57, sidenames 57, transomname 57, liferingname 5, tenderto 5, homeport 10, regonumbers 12).

### Known gotchas
- **SiteGround proxy/CDN caching** (`x-sg-cdn`, `x-proxy-cache: HIT`, `s-maxage=3600`): it served a stale response for the plain `/products` URL (old result, even a 404), which looked like "boatname missing". With `?x=1` the live endpoint returned all 7. Fixed by: no-cache headers in the snippet (`rest_post_dispatch` filter for `/boatnames/v1`) + `?_=Date.now()` cache-buster in all Vue calls. **After snippet changes, purge SG cache** (SG Optimizer → Purge, or Site Tools → Speed → Caching → Flush) and ideally add `/wp-json/boatnames/*` to SG's dynamic-cache exclusions.
- **Boatname (3249) is in category "Uncategorized"**, not `design-tool`, so the tax_query misses it; the snippet force-adds it via `$required_ids`. Better long-term: add it to the Design Tool category in WP Admin.
- **Product keys** were derived from product names: "Lifering Lettering" → `liferinglettering`, but the app expects `liferingname` (store/index.js:246, lifering.vue:92). The snippet now maps keys by ID (`bn_product_key()`).

## Project Overview
Vue.js application for boat name/lettering design tool. Uses Vuex for state management.

## Key Files
- `src/App.vue` - Main app component, loads product data
- `../src/assets/data/designproduct_example.json` - Local product data (7 products, 230 variations)
- `src/assets/data/designdata.json` - Design data
- `src/assets/data/colorpalette.json` - Color palette
- `docs/products_response.json` - Actual API response from WooCommerce

## Data Flow (App.vue:102-190)

### Local Data Load (beforeMount)
```javascript
this.design_data = jDesignData  // from designdata.json
this.products = jProducts        // from designproduct.json
this.processDesignData()
this.processProducts()
```

### API Calls (beforeMount)
Three API calls made at lines 161-190:

1. **Line 161-170**: `GET https://www.boatnames.com.au/wp-json/custom-api/v1/products`
   - Overwrites `this.products` with API response
   - Calls `processProducts()` → `updateDesignProducts()` (Vuex)

2. **Line 172-180**: `POST /designproductdata/` - No response handling

3. **Line 182-190**: `GET /wp-json/custom-api/v1/products` - No response handling

## Local Data Structure (designproduct.json)
```json
{
  "designproducts": [
    {"product": "boatname", "id": 3249, "variations": [...]},  // 81 variations
    {"product": "sidenames", "id": 1909, "variations": [...]}, // 60 variations
    {"product": "transomname", "id": 2025, "variations": [...]}, // 57 variations
    {"product": "liferingname", "id": 2110, "variations": [...]}, // 5 variations
    {"product": "tenderto", "id": 2104, "variations": [...]}, // 5 variations
    {"product": "homeport", "id": 2093, "variations": [...]}, // 10 variations
    {"product": "regonumbers", "id": 2083, "variations": [...]} // 12 variations
  ]
}
```
**Total: 7 products, 230 variations**

## API Response Structure (products_response.json) - CONFIRMED CURRENT
WooCommerce REST API format (`/wp-json/wc/store/v1/products`) - **This is the actual response from the updated App.vue:161 call**:
- **Only 6 products returned** (missing "boatname" / id 3249)
- Different structure: full WC product objects with `name`, `slug`, `prices`, `attributes`, `variations[]`, `images`, etc.
- Products present: transomname (2025), liferingname (2110), tenderto (2104), homeport (2093), regonumbers (2083), sidenames (1909)
- **Missing**: boatname (3249) - the main product with 81 variations

## Critical Issue
**The API response overwrites local data** (App.vue:165):
```javascript
this.products = JSON.parse(httpReq.responseText)
```
This replaces the complete 7-product local data with only 6 products from API, missing "boatname" entirely.

## Conversation History
1. User asked about data parsing at App.vue:161
2. Found local file at `../src/assets/data/designproduct_example.json` (not `src/data/desingproducts.json`)
3. Analyzed local data: 7 products, 230 variations
4. Found API response in `docs/products_response.json` - only 6 products, different structure
5. Identified mismatch: API overwrites local data, losing "boatname" product
6. User requested context.md creation for future reference
7. (2026-12-06) Snippet "not returning boatname": the snippet itself was fine (live with cache-buster returned 7 products). Root cause = SiteGround cache. Also fixed lifering key mismatch, and cart-total being publicly cached. Changes: wpcode-snippet-final.php (no-cache headers, ID→key map), App.vue + cart components (cache-buster). Snippet must be re-pasted into WPCode and the SG cache purged.
8. (2026-12-06) User set a global rule for all projects (`~/.claude-marcos/CLAUDE.md` + `settings.json`): Claude must **ask before changing any code/files**, and must **never commit/push** to any repo; git commits are always done manually by the user. Changes from item 7 are left uncommitted for review.
9. (2026-12-06) Set up a global Claude Code status bar (`~/.claude-marcos/statusline.sh`, `statusLine` in settings.json) showing model, dir, context usage %, session tokens in/out and cost.
10. (2026-12-06) Status bar now starts with an account badge (config dir name + logged-in email from `$CLAUDE_CONFIG_DIR/.claude.json`) to tell the personal `~/.claude-marcos` profile apart from the office one.
11. (2026-12-06) Added a blue "OFFICE" badge + office email to the existing office status bar (`~/.claude/statusline.sh`; backup at `statusline.sh.bak`). Personal profile = magenta badge, office = blue.
12. (2026-12-06) Site stack (detected from public HTML/REST, 2026-12-06): WordPress 7.1.5, WooCommerce 11.3.1, Elementor 4.4.2 (+Pro), AIOSEO 5.0.6.1, NitroPack, Wordfence. Hosted on **SiteGround** (x-sg-cdn headers) but the **SG Optimizer plugin is NOT installed**, so there is no purge button in WP Admin. Purge the SG cache via SiteGround **Site Tools → Speed → Caching → Dynamic Cache → Flush Cache** (and exclude `/wp-json/boatnames/*` there). NitroPack has its own cache: WP Admin → NitroPack → Purge Cache. Full versions: WP Admin → Tools → Site Health → Info → "Copy site info to clipboard".
13. (2026-12-06) Debugging: project is Vue 2.7 + Vuex 3 + Vuetify 2, so Vue DevTools v7 does not work. Use the v6 (legacy) extension (in Firefox, install 6.x from the add-on "Version History") or standalone `npx @vue/devtools@6` + `<script src="http://localhost:8098"></script>`. DevTools only attach in dev (`npm run serve`) unless `Vue.config.devtools = true` is set in main.js (proposed, not applied).
14. (2026-12-06) Error `Cannot read properties of undefined (reading variations)` at namescart.vue:299 (setupData). Cause: race. App.vue beforeMount no longer loads local `designproduct.json` (`//this.products = jProducts`), so `design_products` has no `boatname` until the async API call returns, but `<NameCart>` (StartPage) mounts immediately. `updateReady()` also runs on API failure. The live API is fine (returns all 7, incl. `liferingname`, so the snippet update is live). Proposed fix (awaiting approval): load local JSON first as a fallback, then the API overwrites it; plus gate `<router-view>` on `ready` and/or guard setupData.
15. (2026-12-06) Applied fix for #14 (approved): App.vue loads local designproduct.json first + processProducts() + updateReady() (ready=1); API success replaces products + updateReady() (ready=2); API failure only logs a warning and keeps local data; `<router-view v-if="ready">`. namescart.vue setupData() returns early if `design_products[tag]` is missing. Lint passes. Note: local JSON prices are shown until the API responds, so keep designproduct.json roughly in sync with WooCommerce.
16. (2026-12-06) API missing `attribute_amount` for liferingname (2110) and tenderto (2104). WooCommerce has it: custom attribute "Amount" (e.g. "1x Lifering Lettering"); the snippet whitelist at wpcode-snippet-final.php:149 only allows size/colors. Used by lifering.vue, tender.vue, store/index.js:261. Proposed: add "amount" to the whitelist (awaiting approval). All other products already match the local JSON keys.
17. (2026-12-06) Applied #16 (approved): added "amount" to the attribute whitelist in wpcode-snippet-final.php:149. User must re-paste the snippet into WPCode; then verify the live API returns attribute_amount for 2110/2104.
18. (2026-12-06) User confirmed everything works. Live API now matches local JSON structure exactly (attribute_amount present for 2110/2104). Price differences found: **boatname (3249) prices in WooCommerce are all exactly 0.787x the local JSON** (e.g. 500mm 1 colour: WC $191.27 vs local $243; smallest $29.91 vs $38), regular price, not a sale. Looks like a bulk price edit or wrong data entry; flagged to the user. regonumbers: 10 variations a bit higher in WC (likely a real price update). Also the API prices have float noise (29.910000000000000142…); proposed `round(..., 2)` in the PHP.
19. (2026-12-06) Rego prices: the "Planing Power Boat" option (regocart.vue) has no WC product of its own; it maps via designdata.json to Rego Numbers (2083) size "150mm each side" → variations 2084 (1 colour, $48), 2085 (2 colours, $86), 2086 (3 colours, $130). The same size is shared by Yacht VIC/SA/TAS, so changing it changes those prices too. Change in WP Admin → Products → Rego Numbers → Variations. Guided the user; no code change.
20. (2026-12-06) Explained the powerBoatRego price flow: designdata.json (150mm, each side) → regocart.vue createRawValues builds "150mm each side" → updatePrices → getRegoPrice (regocart.vue:203) filters design_products.regonumbers.variations by attribute_size + attribute_colors (colour count from design_displays.RegoNumber font/shadow/stroke) → prices.RegoNumber.powerBoatRego. The price itself comes from WooCommerce variations 2084/2085/2086 via the API (local designproduct.json only as fallback).
21. (2026-12-06) The local product file was renamed (by the user) to `src/assets/data/designproduct_example.json`. It is still used: App.vue:32 imports it as `jProducts`, and beforeMount loads it as the fallback (see #15). Only App.vue references it.
22. (2026-12-06) Error `reading id` at namescart.vue:356 (getNamePrice). Cause: user had commented out both the local jProducts fallback and `this.products = JSON.parse(...)` in the API callback, so products stayed empty while updateReady() still ran. Applied option A (approved): API is the only product source. Restored JSON.parse; removed processProducts()/updateReady() before the API call, so `<router-view v-if="ready">` waits for the API. API failure → console warning, pages do not render. Added a null guard in getNamePrice (returns null → price 0). Components outside router-view (Topbar, LoadingScreen, DialogManager, HelpController) do not use design_products. designproduct_example.json is now unused (import commented out).
