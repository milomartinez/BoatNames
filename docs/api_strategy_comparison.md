# BoatNames API Strategy - Comparison for Team Discussion

## Problem
The current custom PHP plugin (`../src/wp_phps/backup/designtool.php`) breaks on WordPress updates because it's installed as a regular plugin. We need a stable way to fetch product data (7 products, 230 variations with pricing) from WooCommerce.

## Why We're Using Hardcoded JSON Files (Current State)
The app currently loads product data from local JSON files (`../src/assets/data/designproduct_example.json`, `designdata.json`, `colorpalette.json`) because **the old custom API endpoint was failing/returning errors**. This workaround is **not optimal**:

- **Price changes require manual code updates** - Every time a price changes in WooCommerce, someone must manually edit `designproduct.json` and redeploy the Vue app
- **New products can't be added dynamically** - When a new product is added in WooCommerce (like the new one being requested), it won't appear in the app until the JSON is manually updated and redeployed
- **Data drift** - The local JSON becomes out of sync with the actual WooCommerce catalog
- **Deployment friction** - Every catalog change = code change + build + deploy cycle

---

## Option Comparison

| Criteria | **Option 1: WC REST API v3 + Client Transform** | **Option 2: WC Store API (Public)** | **Option 3: Must-Use Plugin (mu-plugin)** |
|----------|------------------------------------------------|-------------------------------------|-------------------------------------------|
| **Auth Required** | Yes (Consumer Key/Secret) | No (public) | No (public) |
| **Survives WP Updates** | ✅ Yes (uses core WC API) | ✅ Yes (core WC API) | ✅ Yes (mu-plugins never disabled) |
| **Returns Exact Format** | ❌ No - needs Vue transformation | ❌ No - different format, missing boatname | ✅ Yes - matches `designproducts` exactly |
| **Setup Complexity** | Medium (create API keys + Vue transform logic) | Low (just fetch) | Low (one PHP file via SFTP) |
| **Server Access Needed** | No (WP Admin only) | No | **Yes** (SFTP/SSH to `wp-content/mu-plugins/`) |
| **Maintenance** | None (core API) | None (core API) | Edit PHP file directly |
| **Products Returned** | All 7 (if category correct) | Only 6 (boatname missing) | All 7 (matches current query) |
| **Risk** | Low | Medium (missing product) | Low (but requires file access) |

---

## Detailed Explanation

### Option 1: WooCommerce REST API v3 (Recommended if you have API keys)
**How it works:** Create REST API keys in WP Admin → WooCommerce → Settings → Advanced → REST API. Fetch products via `/wp-json/wc/v3/products?category=67&type=variable` then variations via `/wp-json/wc/v3/products/<id>/variations`. Transform in Vue to match `designproducts` format.

**Pros:** Uses official supported API, no server file access, survives all updates.
**Cons:** Requires API keys, needs client-side data transformation (~50 lines of Vue code).

---

### Option 2: WooCommerce Store API (Public, No Auth)
**How it works:** Use `/wp-json/wc/store/v1/products?category=67` - public, no keys needed.

**Pros:** Zero config, no auth, public.
**Cons:** **Currently missing "boatname" product** (3249, 81 variations) - likely category issue. Different JSON format requires transformation. Unreliable if catalog changes.

---

### Option 3: Must-Use Plugin (mu-plugin) - **Closest to Current Setup**
**How it works:** Create `/wp-content/mu-plugins/boatnames-api.php` (single file). Exposes `/wp-json/boatnames/v1/products` returning **exact same format** as current PHP plugin.

**Pros:** 
- Returns identical `designproducts` structure - **zero Vue changes**
- Survives WP/core/theme/plugin updates automatically
- No authentication needed
- No WP Admin management (can't be accidentally disabled)

**Cons:** 
- **Requires SFTP/SSH access** to server
- Edits require file access (not WP Admin)
- Slightly "manual" deployment

---

## Recommendation

| If you have... | Choose |
|----------------|--------|
| **SFTP/SSH access** + want zero Vue changes | **Option 3** (mu-plugin) |
| **WooCommerce REST API keys** + OK with Vue transform | **Option 1** (WC REST v3) |
| Neither, but can fix product categories in WP | **Option 2** (Store API) |

**My suggestion:** Option 3 if you can deploy a file to the server. It's a 5-minute deploy, keeps the exact same data contract, and eliminates the "breaks on update" problem permanently.

---

## Next Steps

1. **Confirm**: Do you have SFTP/SSH access to `wp-content/mu-plugins/`?
2. **If yes**: I'll provide the exact mu-plugin file to upload
3. **If no**: We'll pursue Option 1 (need WC REST API keys from WP Admin)