# BoatNames Project Context

## Project Overview
Vue.js application for boat name/lettering design tool. Uses Vuex for state management.

## Key Files
- `src/App.vue` - Main app component, loads product data
- `src/assets/data/designproduct.json` - Local product data (7 products, 230 variations)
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
2. Found local file at `src/assets/data/designproduct.json` (not `src/data/desingproducts.json`)
3. Analyzed local data: 7 products, 230 variations
4. Found API response in `docs/products_response.json` - only 6 products, different structure
5. Identified mismatch: API overwrites local data, losing "boatname" product
6. User requested context.md creation for future reference