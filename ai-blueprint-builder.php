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

function aib_generate_layout()
{
    check_ajax_referer(
        'aib_generate_layout_nonce',
        'nonce'
    );

    $prompt = isset($_POST['prompt'])
        ? sanitize_textarea_field(wp_unslash($_POST['prompt']))
        : '';

    if (empty($prompt)) {
        wp_send_json_error(array(
            'message' => 'Prompt is required.'
        ));
    }

 // 'http://127.0.0.1:5000/api/blueprint/generate',

    /**
     * Node Microservice
     */
    $response = wp_remote_post(
'https://retrieve-nato-intermediate-should.trycloudflare.com/api/blueprint/generate',
        array(
            'timeout' => 90,
            'headers' => array(
                'Content-Type' => 'application/json'
            ),
            'body' => wp_json_encode(array(
                'prompt' => $prompt
            ))
        )
    );

    if (is_wp_error($response)) {

        wp_send_json_error(array(
            'message' => $response->get_error_message()
        ));

    }

    $code = wp_remote_retrieve_response_code($response);
    $body = wp_remote_retrieve_body($response);

    if ($code !== 200) {

        wp_send_json_error(array(
            'message' => 'Node service returned HTTP ' . $code
        ));

    }

    $json = json_decode($body, true);

    if (json_last_error() !== JSON_ERROR_NONE) {

        wp_send_json_error(array(
            'message' => 'Invalid JSON returned by Node service.'
        ));

    }

    if (!isset($json['blocks']) || !is_array($json['blocks'])) {

        wp_send_json_error(array(
            'message' => 'Layout payload is missing blocks.'
        ));

    }

    wp_send_json_success($json);
}
