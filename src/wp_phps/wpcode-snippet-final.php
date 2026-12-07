<?php
/*
 * BoatNames Design Tool API - WPCode Version
 * REST endpoints with CORS + Debug endpoint
 */

add_action('rest_api_init', function () {
    register_rest_route('boatnames/v1', '/products', [
        'methods'             => 'GET',
        'callback'            => 'bn_get_design_products',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('boatnames/v1', '/cart-total', [
        'methods'             => 'GET',
        'callback'            => 'bn_get_cart_total',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('boatnames/v1', '/debug/product/(?P<id>\d+)', [
        'methods'             => 'GET',
        'callback'            => 'bn_debug_product',
        'permission_callback' => '__return_true',
    ]);
});

add_filter('rest_pre_serve_request', function ($response) {
    if ($response instanceof WP_REST_Response || $response instanceof WP_HTTP_Response) {
        $response->header('Access-Control-Allow-Origin', '*');
        $response->header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        $response->header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        $response->header('Access-Control-Allow-Credentials', 'true');
    }
    return $response;
}, 999);

// Never let SiteGround's proxy/CDN or browsers cache our endpoints.
// Without this, SG served a stale response (old 6-product list / 404) for up to 1h,
// and cart-total (per-visitor) was being cached publicly.
add_filter('rest_post_dispatch', function ($response, $server, $request) {
    if (strpos($request->get_route(), '/boatnames/v1') === 0 && $response instanceof WP_HTTP_Response) {
        $response->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0, s-maxage=0');
        $response->header('Pragma', 'no-cache');
        $response->header('X-Cache-Enabled', 'False');
        if (!defined('DONOTCACHEPAGE')) define('DONOTCACHEPAGE', true);
    }
    return $response;
}, 10, 3);

add_action('init', function () {
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        if (isset($_SERVER['REQUEST_URI']) && strpos($_SERVER['REQUEST_URI'], '/wp-json/boatnames/') !== false) {
            header('Access-Control-Allow-Origin: *');
            header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
            header('Access-Control-Allow-Headers: Content-Type, Authorization');
            header('Access-Control-Allow-Credentials: true');
            header('Access-Control-Max-Age: 86400');
            http_response_code(200);
            exit;
        }
    }
});

function bn_get_design_products() {
    $args = [
        'post_type'      => 'product',
        'post_status'    => 'publish',
        'posts_per_page' => -1,
        'tax_query'      => [
            [
                'taxonomy' => 'product_cat',
                'field'    => 'slug',
                'terms'    => ['design-tool'],
                'operator' => 'IN',
            ],
        ],
    ];

    $query = new WP_Query($args);
    $products = [];
    $found_ids = [];

    while ($query->have_posts()) {
        $query->the_post();
        $product = wc_get_product(get_the_ID());

        if (!$product->is_type('variable')) continue;

        $product_data = bn_build_product_data($product);
        if ($product_data) {
            $products[] = $product_data;
            $found_ids[] = $product->get_id();
        }
    }

    wp_reset_postdata();

    // Explicitly ensure boatname (ID 3249) is included
    $required_ids = [3249];
    foreach ($required_ids as $req_id) {
        if (!in_array($req_id, $found_ids, true)) {
            $product = wc_get_product($req_id);
            if ($product && $product->is_type('variable')) {
                $product_data = bn_build_product_data($product);
                if ($product_data && !empty($product_data['variations'])) {
                    $products[] = $product_data;
                }
            }
        }
    }

    return rest_ensure_response(['designproducts' => $products]);
}

// Stable keys the Vue app expects (store/index.js uses design_products.<key>).
// Keyed by product ID so renaming a product in WP Admin never breaks the app.
function bn_product_key($product) {
    $map = [
        3249 => 'boatname',
        1909 => 'sidenames',
        2025 => 'transomname',
        2110 => 'liferingname',
        2104 => 'tenderto',
        2093 => 'homeport',
        2083 => 'regonumbers',
        17461 => 'clubname',
        17468 => 'sailnumber',
    ];
    $id = $product->get_id();
    return $map[$id] ?? strtolower(str_replace(' ', '', $product->get_name()));
}

function bn_build_product_data($product) {
    $product_data = [
        'id'         => $product->get_id(),
        'product'    => bn_product_key($product),
        'slug'       => $product->get_slug(),
        'variations' => [],
    ];

    foreach ($product->get_available_variations() as $variation_data) {
        $variation = wc_get_product($variation_data['variation_id']);
        $attributes = $variation->get_attributes();

        $variation_item = [
            'id'    => $variation->get_id(),
            'price' => (float) $variation->get_price(),
        ];

        foreach ($attributes as $key => $value) {
            $key_clean = strtolower(str_replace('pa_', '', $key));
            if (in_array($key_clean, ['size', 'colors', 'amount'], true)) {
                $variation_item['attribute_' . $key_clean] = $value;
            }
        }

        $product_data['variations'][] = $variation_item;
    }

    return $product_data;
}

function bn_debug_product($request) {
    $id = (int) $request->get_param('id');
    $product = wc_get_product($id);

    if (!$product) {
        return new WP_REST_Response(['error' => 'Product not found', 'id' => $id], 404);
    }

    $categories = wp_get_post_terms($id, 'product_cat', ['fields' => 'all']);
    $variations = $product->is_type('variable') ? $product->get_available_variations() : [];

    return new WP_REST_Response([
        'id' => $product->get_id(),
        'name' => $product->get_name(),
        'type' => $product->get_type(),
        'status' => $product->get_status(),
        'categories' => array_map(function($c) {
            return ['id' => $c->term_id, 'name' => $c->name, 'slug' => $c->slug];
        }, $categories),
        'variations_count' => count($variations),
        'variation_ids' => array_map(function($v) { return $v['variation_id']; }, $variations),
    ], 200);
}

function bn_get_cart_total() {
    if (!class_exists('WooCommerce')) {
        return new WP_REST_Response(['error' => 'WooCommerce not active'], 400);
    }

    if (!WC()->cart) {
        wc_load_cart();
    }

    if (!WC()->cart) {
        return new WP_REST_Response(['carttotal' => 0.0], 200);
    }

    $total = WC()->cart->get_total();

    return new WP_REST_Response([
        'carttotal' => floatval($total)
    ], 200);
}