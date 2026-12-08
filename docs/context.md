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
23. (2026-12-06) New request: "Club ___" and "Sail Number ___", $15/50mm, $20/75mm, $25/100mm each. Plan given: create 2 variable WC products ("Club Name", "Sail Number") in the Design Tool category, custom attribute `Size` (50mm|75mm|100mm, used for variations), prices 15/20/25, plus WC Fields Factory text fields (wccpf_clubname / wccpf_sailnumber). PHP: works as is (keys come from names: clubname/sailnumber); only add the new IDs to bn_product_key() once known. Vue: needs a new cart UI + store add-to-cart action. Open questions: per sticker or per pair, colour pricing, which page/tab. Waiting for product IDs and answers.
24. (2026-12-06) Club/Sail answers: priced per sticker (quantity), no colour pricing, placed after Tender in the "Extras" tab (route /homeport → views/HomePort.vue + components/cart/homeportcart.vue). Proposed (awaiting approval): WC products named exactly "Club Name"/"Sail Number" (keys clubname/sailnumber); PHP adds `slug` to the output (+ optional ID map); new src/components/cart/stickercart.vue (text, Height select, Quantity, price = variation × qty, Add to Cart, hidden if the product is missing from the API); store action addStickerToCart (/product/<slug>/?add-to-cart&variation_id&quantity&wccpf_<field>, URL-encoded); `<StickerCart/>` after Tender in homeportcart.vue. Open: plain stickers (assumed) vs using the Home Port font/colours.
25. (2026-12-06) Implemented Club/Sail Number as plain stickers (approved): new src/components/cart/stickercart.vue (keys clubname/sailnumber; text + Height + Quantity; price = variation × qty; card hidden until the product exists in the API); store action addStickerToCart (POST /product/<slug>/?add-to-cart=<id>&variation_id&quantity&wccpf_<clubname|sailnumber>=<encoded text>; loading screen + RESPONSE_OK popup); `<StickerCart/>` after the Tender card in homeportcart.vue; PHP now also returns `slug`. Lint + production build pass. Still to do by the user: create the WC products ("Club Name", "Sail Number", Design Tool category, Size 50/75/100mm = 15/20/25, WCFF fields clubname/sailnumber), re-paste the PHP into WPCode, rebuild + deploy the Vue app. Optional: add the new IDs to bn_product_key().
26. (2026-12-06) Gave the user detailed WooCommerce steps for creating "Club Name" and "Sail Number" (variable product, Design Tool category, custom attribute Size, generate variations, prices 15/20/25, WC Fields Factory fields clubname/sailnumber with a product rule). No code change.
27. (2026-12-06) The user is in the WC Fields Factory (WCFF) field-group editor (screenshot docs/Screenshot From 2026-12-06 20-28-27.png). Guided: drag TEXT into "Drop here", Label "Club Name", key `clubname`; set Cloning to No (with cloning, WCFF may expect indexed names like wccpf_clubname_1, but the app sends wccpf_clubname); Target: Product is equal to Club Name; Publish. Compare with the existing Tender To group.
28. (2026-12-06) WCFF field editor (docs/Pasted image.png): the label is the text box in the dark header bar ("Club Name"); there is no editable key field. WCFF generates the key itself, and it shows in the "Field Key" column after Update Field + Save. User will report the generated keys; if they are not `clubname`/`sailnumber`, update the `field:` values in stickercart.vue. Advised: Required Yes + Message, Cloneable No, keep Show in Cart/Order Meta/Send to Customer = Yes.
29. (2026-12-06) Club Name product created: ID 17461 (/product/club-name/), variable, Size 50/75/100mm, 3 variations (17462-17464). WCFF generates random keys: the club field input is `wccpf_XKz9YRq7sDmg` (confirmed in the product page HTML), so the app must send that instead of wccpf_clubname. Not yet in the boatnames API: its only category is "Uncategorized" (needs Design Tool). Proposed (awaiting approval): stickercart.vue field "clubname" → "XKz9YRq7sDmg" + add 17461 to bn_product_key(). Sail Number not created yet.
30. (2026-12-06) Guided the user in WP to set Club Name (17461) to the Design Tool category and rename attribute sIze → Size (same internal slug "size", so the variations stay linked; check that no variation shows "Any Size"). Waiting for confirmation, then verify the API and apply #29 once approved.
31. (2026-12-06) Verified: Club Name (17461) is now in the boatnames API as "clubname" with 50/75/100mm = $15/$20/$25 (variations 17462-17464). The attribute is saved as lowercase "size" (fine). `slug` is null for every product, so the live WPCode snippet does not have the slug line yet (needs re-paste). Found a bug in my addStickerToCart: with no slug the URL becomes /product/?add-to-cart (likely 404 → treated as a failure). Proposed fix: fall back to "/?add-to-cart". Sail Number not created yet.
32. (2026-12-06) The user is creating Sail Number first; the code changes from #31 are on hold until then. Gave a short checklist.
33. (2026-12-06) Sail Number created: ID 17468 (/product/sail-number/), variations 17469/17470/17471 = 50/75/100mm $15/$20/$25, Design Tool, attribute Size (both products fixed). WCFF keys: Club `wccpf_XKz9YRq7sDmg`, Sail `wccpf_Au2JloHgMyBg`. Live test with a throwaway guest cart (no order): Club 75mm ×2 via /product/club-name/?add-to-cart → 200, text saved ("&" encoded OK); Sail 100mm ×1 via /?add-to-cart → 200, text saved. Findings: (a) the Sail WCFF field label is empty (shows blank in the cart/order); (b) Club 75mm ×2 came out at $19 each, not $20: a quantity discount rule (probably Woo Discount Rules) applies, so the app price (20×2) differs from the cart (38); (c) the "/?add-to-cart" fallback works. Proposed code (awaiting approval): stickercart field keys, store fallback "/", PHP ID map 17461/17468.
34. (2026-12-06) Decision: no discount for Club/Sail, and the app always sends quantity 1 (like the Rego options). Test: qty 1 → $20 (no discount), and each add with different text is its own cart line. The discount only triggers at qty ≥2 on one line, so a customer raising the qty in the WC cart would still get it: exclude 17461/17468 in Woo Discount Rules. Proposed (awaiting approval): remove the Quantity field from stickercart.vue (price = variation price, send quantity=1) + the #33 changes.
35. (2026-12-06) Applied #33/#34 (approved): stickercart.vue has no Quantity field (price = variation price, always qty 1) and uses WCFF keys XKz9YRq7sDmg (Club) / Au2JloHgMyBg (Sail); store addStickerToCart falls back to "/?add-to-cart" when there is no slug; PHP bn_product_key adds 17461 clubname, 17468 sailnumber. Lint + build pass. To do by the user: fix the empty Sail WCFF label, exclude 17461/17468 in Woo Discount Rules, re-paste the PHP into WPCode, rebuild + deploy.
36. (2026-12-06) Slow first display: the products API takes ~2.5s, but a bare WP REST call already takes ~2.0s (WordPress boot on SiteGround), so the endpoint itself adds only ~0.5s. Proposed (awaiting approval): render pages immediately (remove router-view v-if=ready), show the existing LoadingScreen overlay (store.loading_screen, dark background + spinner) until the API answers, and make the components react to design_products arriving: tender.vue/lifering.vue (created → loadData + watch), homeportcart (processHomeport guard + watch), regocart (getRegoPrice guard + watch), namescart (watch → setupData + updatePrices); store updateDesignProducts builds the object, then assigns it once. Optional: cache the PHP output in a transient.
37. (2026-12-06) Applied #36 + error message (approved). App.vue: router-view renders immediately; loading_screen overlay on during the products request, off on any outcome; XHR timeout 30s; invalid/failed response → v-snackbar "Couldn't load prices, please refresh the page." with a Refresh button. store.updateDesignProducts assigns the built object once. tender.vue/lifering.vue: loadData() on create + watch design_products. homeportcart: processHomeport guarded + watch; getHomePort returns null if data/variation missing. regocart: getRegoPrice returns null if missing + watch → updatePrices. namescart: dead readyCount watcher replaced by a design_products watcher. Add to Cart buttons now also require a price (namescart uses current_price because prices.BoatName.boatname is not a reactive key; regocart prices.RegoNumber[id]; homeportcart prices.HomePort[id]). Lint + build pass; not browser-tested yet.
38. (2026-12-06) Request: publicPath for build vs serve. Proposed (awaiting approval + spelling confirmation, "/designew/" vs "/designnew/"): vue.config.js publicPath = isDev ? "/designnew/designtmp/" : "/designnew/" (isDev already defined there).
39. (2026-12-06) The user dropped the publicPath change (#38). vue.config.js stays "/designnew/designtmp/".
40. (2026-12-06) Fonts: 101 .woff files (2.8MB) in src/assets/fnts, referenced only by src/assets/css/fonts.css (98 @font-face, url("~@/assets/fnts/...")), imported by fontlist.vue. Webpack copies them as dist/fonts/<name>.<hash>.woff on every build. fonts.json "src" (.ttf paths) is not used. Proposed (awaiting approval): move them to public/fnts/ + a public/fnts/fonts.css with relative urls, loaded at runtime from main.js via process.env.BASE_URL (works with any publicPath and when the app is embedded in WP), remove the @import in fontlist.vue. dist/fnts keeps stable names, so it can be uploaded once and skipped afterwards.
41. (2026-12-06) Applied #40 (approved): 102 .woff files moved src/assets/fnts → public/fnts/ (plain mv, not staged); fonts.css moved to public/fnts/fonts.css with relative urls; src/assets/css/ removed (it held only fonts.css); main.js injects <link href=BASE_URL+"fnts/fonts.css">; fontlist.vue @import removed. Build → dist/fnts/ with original names (no more hashed dist/fonts/). Dev server serves /designnew/designtmp/fnts/fonts.css + woff = 200. Upload dist/fnts once; skip it on later deploys unless fonts change.
42. (2026-12-08) Removed the Vue tab icon (approved): deleted the <link rel="icon"> line from public/index.html and deleted public/favicon.ico. The browser now falls back to the site root /favicon.ico (the WordPress icon). For no icon at all: `<link rel="icon" href="data:,">`.
