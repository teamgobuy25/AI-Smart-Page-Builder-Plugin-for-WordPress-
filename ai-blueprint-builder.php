<?php
/**
 * Plugin Name: AI Blueprint Page Builder
 * Description: Generates editable native blocks directly from a text description.
 * Version: 1.0.2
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
        '1.0.2',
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
// Do NOT register wp_ajax_nopriv_ in production; remove this if you don't need unauthenticated access
// add_action('wp_ajax_nopriv_aib_generate_layout', 'aib_generate_layout');

function aib_generate_layout()
{
    // Always check nonce unless explicitly disabled for local debugging
    if (!defined('AIB_SKIP_AJAX_NONCE_CHECK') || !AIB_SKIP_AJAX_NONCE_CHECK) {
        check_ajax_referer('aib_generate_layout_nonce', 'nonce');
    }

    $prompt = isset($_POST['prompt'])
        ? sanitize_textarea_field(wp_unslash($_POST['prompt']))
        : '';

    if (empty($prompt)) {
        wp_send_json_error('Prompt text string is empty or missing from payload.', 400);
    }

    /**
     * Node Microservice Target Endpoint
     * ⚠️ IMPORTANT: Every time you restart cloudflared inside Termux, you MUST paste the new URL string here!
     */
    $node_service_url = 'http://127.0.0.1:5000/api/blueprint/generate';

    $response = wp_remote_post(
        $node_service_url,
        array(
            'timeout'   => 150,
            'sslverify' => false, // In production, enable SSL and proper TLS
            'headers'   => array(
                'Content-Type' => 'application/json'
            ),
            'body'      => json_encode(array(
                'prompt' => $prompt
            ))
        )
    );

    if (is_wp_error($response)) {
        wp_send_json_error(
            'Outbound Node Proxy Connection Failed: ' . $response->get_error_message() . '. Ensure your cloudflared tunnel command is active in Termux.',
            502
        );
    }

    $code = wp_remote_retrieve_response_code($response);
    $body = wp_remote_retrieve_body($response);

    if ($code !== 200) {
        wp_send_json_error(
            'Node service returned an HTTP error: ' . $code . '. Confirm your Express port mapping is listening on 0.0.0.0.',
            $code
        );
    }

    $json = json_decode($body, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        wp_send_json_error(
            'Invalid parsing payload response. The Node engine sent non-JSON raw tracking data back: ' . substr($body, 0, 100),
            500
        );
    }

    // New behavior: Node returns { code: "..." } instead of { blocks: [...] }
    // We accept any valid response structure and forward it as-is.
    if (!isset($json) || !is_array($json)) {
        wp_send_json_error(
            'The Node microservice responded with an invalid or missing JSON payload.',
            500
        );
    }

    // Success responses send clean objects back down the wire
    wp_send_json_success($json);
}