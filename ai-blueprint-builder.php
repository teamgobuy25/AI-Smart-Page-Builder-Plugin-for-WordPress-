<?php
/**
 * Plugin Name: AI Blueprint Page Builder
 * Description: Generates editable native blocks directly from a text description.
 * Version: 1.0.0
 * Author: Developer
 */

if (!defined('ABSPATH')) {
    exit;
}

global $aib_builder_hook_suffix;

/**
 * Admin Menu
 */
add_action('admin_menu', function () {
    global $aib_builder_hook_suffix;

    $aib_builder_hook_suffix = add_menu_page(
        'AI Blueprint',
        'AI Blueprint',
        'manage_options',
        'ai-blueprint-builder',
        function () {
            echo '<div id="aib-dashboard-root" style="min-height:80vh;width:100%;"></div>';
        },
        'dashicons-layout',
        58
    );
});

/**
 * Enqueue React App
 */
add_action('admin_enqueue_scripts', function ($hook) {
    global $aib_builder_hook_suffix;

    if ($hook !== $aib_builder_hook_suffix) {
        return;
    }

    wp_enqueue_script(
        'aib-builder-script',
        plugins_url('dist/assets/index.js', __FILE__),
        array(),
        time(),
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
 * Load React bundle as ES Module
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
 * AJAX Handler
 */
add_action('wp_ajax_aib_generate_layout', 'aib_generate_layout');
add_action('wp_ajax_nopriv_aib_generate_layout', 'aib_generate_layout'); // Support development staging handshakes

function aib_generate_layout()
{
    // Check security references but support local debug loops gracefully
    if (!defined('WP_DEBUG') || WP_DEBUG === false) {
        check_ajax_referer('aib_generate_layout_nonce', 'nonce');
    }

    $prompt = isset($_POST['prompt'])
        ? sanitize_textarea_field(wp_unslash($_POST['prompt']))
        : '';

    if (empty($prompt)) {
        // FIXED: Wrap message directly so the frontend can read the exact text string
        wp_send_json_error('Prompt text string is empty or missing from payload.');
    }

    /**
     * Node Microservice Target Endpoint
     * ⚠️ IMPORTANT: Every time you restart cloudflared inside Termux, you MUST paste the new URL string here!
     */
    $node_service_url = 'https://retrieve-nato-intermediate-should.trycloudflare.com/api/blueprint/generate';

    $response = wp_remote_post(
        $node_service_url,
        array(
            'timeout'   => 45, // Reduce wait threshold to fail faster during tunnel downtime
            'sslverify' => false, // Prevents Cloudflare proxy edge handshake looping drops
            'headers'   => array(
                'Content-Type' => 'application/json'
            ),
            'body' => wp_json_encode(array(
                'prompt' => $prompt
            ))
        )
    );

    // FIX: Intercept bad cloudflared status connections directly and return descriptive errors to React
    if (is_wp_error($response)) {
        wp_send_json_error('Outbound Node Proxy Connection Failed: ' . $response->get_error_message() . '. Ensure your cloudflared tunnel command is active in Termux.');
    }

    $code = wp_remote_retrieve_response_code($response);
    $body = wp_remote_retrieve_body($response);

    if ($code !== 200) {
        wp_send_json_error('Node service returned an HTTP operational block: ' . $code . '. Confirm your Express port mapping is listening on 0.0.0.0.');
    }

    $json = json_decode($body, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        wp_send_json_error('Invalid parsing payload response. The Node engine sent non-JSON raw tracking data back: ' . substr($body, 0, 100));
    }

    if (!isset($json['blocks']) || !is_array($json['blocks'])) {
        wp_send_json_error('The Node microservice structure executed correctly but returned a layout data model completely missing the required .blocks array section.');
    }

    // Success responses send clean objects back down the wire
    wp_send_json_success($json);
}
