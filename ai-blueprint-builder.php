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

global $aib_builder_hook_suffix;
$aib_builder_hook_suffix = '';

/**
 * STAGE 1: CONSOLIDATED UNIFIED SINGLE ADMINISTRATIVE MENU HOOK
 * Uses a reliable native Dashicon to ensure it renders across all servers.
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
 *
 * This handler forwards the request to the external Node.js service
 * that generates the HTML via the AI blueprint API.
 */
add_action('wp_ajax_aib_generate_layout', 'aib_generate_layout');

function aib_generate_layout()
{
    // Optional: skip nonce check in special environments
    if (!defined('AIB_SKIP_AJAX_NONCE_CHECK') || (defined('AIB_SKIP_AJAX_NONCE_CHECK') && !AIB_SKIP_AJAX_NONCE_CHECK)) {
        check_ajax_referer('aib_generate_layout_nonce', 'nonce');
    }

    $prompt = '';
    $site_type = 'landing';

    if (isset($_POST['prompt']) && is_string($_POST['prompt'])) {
        $prompt = sanitize_textarea_field(wp_unslash($_POST['prompt']));
    }

    if (isset($_POST['siteType']) && is_string($_POST['siteType'])) {
        $site_type = sanitize_key($_POST['siteType']);
    }

    if (empty($prompt)) {
        wp_send_json_error(
            'Prompt text string is empty or missing from payload.',
            400
        );
        return;
    }

    // IMPORTANT: Replace this URL with your actual Node service endpoint
    $node_service_url = 'http://127.0.0.1:5000/api/blueprint/generate';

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
        wp_send_json_error(
            'Outbound Node Proxy Connection Failed: ' . $response->get_error_message(),
            502
        );
        return;
    }

    $code = wp_remote_retrieve_response_code($response);
    $body = wp_remote_retrieve_body($response);

    if ($code !== 200) {
        wp_send_json_error(
            'Node service returned an HTTP error: ' . $code,
            $code
        );
        return;
    }

    $json = json_decode($body, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        wp_send_json_error(
            'Invalid parsing payload response. Raw response: ' . substr($body, 0, 200),
            500
        );
        return;
    }

    wp_send_json_success($json);
}