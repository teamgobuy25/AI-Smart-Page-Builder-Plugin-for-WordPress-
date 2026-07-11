<?php
/**
 * Plugin Name:       AI Smart Website Builder
 * Plugin URI:        https://go-buy.site/ai-website-builder
 * Description:       An advanced AI-powered landing page and multi-section storefront layout engine builder. Generates professional HTML templates for landing pages, e-commerce, shop fronts, product pages, dashboards, hotels, schools, hospitals, banks, and simple pages.
 * Version:           1.0.0
 * Author:            GoBuy Team
 * Author URI:        https://go-buy.site
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       ai-website-builder
 * Domain Path:       /languages
 * Requires at least: 5.8
 * Requires PHP:      7.4
 * Tested up to:      6.8
 */

if (!defined('ABSPATH')) {
    exit; // Exit if accessed directly
}

// Increase limits for large responses
@ini_set('memory_limit', '256M');
@ini_set('post_max_size', '50M');
@ini_set('max_execution_time', '300');

global $aib_builder_hook_suffix;
$aib_builder_hook_suffix = '';


/**
 * STAGE 1: CONSOLIDATED UNIFIED SINGLE ADMINISTRATIVE MENU HOOK
 */
add_action('admin_menu', function () {
    global $aib_builder_hook_suffix;

    $aib_builder_hook_suffix = add_menu_page(
        __('AI Smart Website Builder Workspace', 'ai-website-builder'),
        __('AI Website Builder', 'ai-website-builder'),
        'manage_options',
        'ai-website-builder-dashboard',
        'aiw_render_dashboard_canvas',
        'dashicons-text-page',
        58
    );
});


/**
 * STAGE 2: RENDER ADMINISTRATIVE DASHBOARD CANVAS
 */
function aiw_render_dashboard_canvas() {
    if (!current_user_can('manage_options')) {
        wp_die('You do not have permission to access this page.');
    }
    echo '<div id="aib-dashboard-root" style="min-height:80vh;width:100%;box-sizing:border-box;"></div>';
}


/**
 * STAGE 3: LOAD PLUGIN ASSETS ON THE ADMIN PAGE
 */
add_action('admin_enqueue_scripts', function ($hook) {
    global $aib_builder_hook_suffix;

    if ($hook !== $aib_builder_hook_suffix) {
        return;
    }

    $plugin_dir = plugin_dir_url(__FILE__);
    $asset_js_path = plugin_dir_path(__FILE__) . 'dist/assets/index.js';

    $asset_version = file_exists($asset_js_path)
        ? filemtime($asset_js_path)
        : '1.0.0';

    wp_enqueue_script(
        'aib-builder-script',
        $plugin_dir . 'dist/assets/index.js',
        array(),
        $asset_version,
        true
    );

    wp_localize_script(
        'aib-builder-script',
        'aibSettings',
        array(
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce'   => wp_create_nonce('aib_generate_layout_nonce'),
        )
    );
});


/**
 * STAGE 4: ENSURE SCRIPT IS LOADED AS AN ES MODULE
 */
add_filter('script_loader_tag', function ($tag, $handle, $src) {
    if ($handle !== 'aib-builder-script') {
        return $tag;
    }
    return sprintf(
        '<script type="module" src="%s"></script>',
        esc_url($src)
    );
}, 10, 3);


/**
 * STAGE 5: AJAX HANDLER FOR GENERATING LAYOUTS
 */
add_action('wp_ajax_aib_generate_layout', 'aib_handle_generate_layout');

function aib_handle_generate_layout()
{
    // Log request start
    error_log('[AI Builder] AJAX request started');

    // Nonce check (optional skip)
    if (!defined('AIB_SKIP_AJAX_NONCE_CHECK') || (defined('AIB_SKIP_AJAX_NONCE_CHECK') && !AIB_SKIP_AJAX_NONCE_CHECK)) {
        $nonce = isset($_POST['nonce']) ? sanitize_text_field($_POST['nonce']) : '';
        if (!wp_verify_nonce($nonce, 'aib_generate_layout_nonce')) {
            error_log('[AI Builder] Nonce verification failed');
            wp_send_json_error('Invalid security nonce', 403);
            return;
        }
    }

    // Get prompt and site type
    $prompt = '';
    $site_type = 'landing';

    if (isset($_POST['prompt']) && is_string($_POST['prompt'])) {
        $prompt = sanitize_textarea_field(wp_unslash($_POST['prompt']));
    }

    if (isset($_POST['siteType']) && is_string($_POST['siteType'])) {
        $site_type = sanitize_key($_POST['siteType']);
    }

    if (empty($prompt)) {
        error_log('[AI Builder] Empty prompt received');
        wp_send_json_error('Prompt text string is empty or missing from payload.', 400);
        return;
    }

    error_log('[AI Builder] Request - Prompt: ' . substr($prompt, 0, 50) . ', Type: ' . $site_type);

    // IMPORTANT: Replace this URL with your actual Node service endpoint
    $node_service_url = 'http://127.0.0.1:5000/api/blueprint/generate';

    // Call Node.js service
    $response = wp_remote_post(
        $node_service_url,
        array(
            'timeout'   => 150,
            'sslverify' => false,
            'headers'   => array(
                'Content-Type' => 'application/json',
            ),
            'body'      => json_encode(array(
                'prompt'   => $prompt,
                'siteType' => $site_type,
            )),
        )
    );

    if (is_wp_error($response)) {
        error_log('[AI Builder] WP Error: ' . $response->get_error_message());
        wp_send_json_error(
            'Outbound Node Proxy Connection Failed: ' . $response->get_error_message(),
            502
        );
        return;
    }

    $code = wp_remote_retrieve_response_code($response);
    $body = wp_remote_retrieve_body($response);

    error_log('[AI Builder] Node.js response - HTTP Code: ' . $code);
    error_log('[AI Builder] Node.js response body length: ' . strlen($body));

    if ($code !== 200) {
        error_log('[AI Builder] Node.js HTTP error: ' . $code);
        wp_send_json_error(
            'Node service returned an HTTP error: ' . $code,
            $code
        );
        return;
    }

    $json = json_decode($body, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        error_log('[AI Builder] Invalid JSON response: ' . json_last_error_msg());
        wp_send_json_error(
            'Invalid parsing payload response. Raw response: ' . substr($body, 0, 200),
            500
        );
        return;
    }

    // Log the code length we're about to return
    $code_length = strlen($json['code'] ?? '');
    error_log('[AI Builder] Decoded code length: ' . $code_length);

    if (empty($json['code'])) {
        error_log('[AI Builder] No code in response from Node.js');
        wp_send_json_error('No HTML code generated by AI service', 502);
        return;
    }

    // ✅ Return the full response structure
    error_log('[AI Builder] Sending success response with ' . $code_length . ' chars');
    wp_send_json_success($json);
}