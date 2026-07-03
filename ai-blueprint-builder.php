<?php
/**
 * Plugin Name: AI Blueprint Page Builder
 * Description: Generates editable native blocks directly from a text description.
 * Version:     1.0.0
 * Author:      Developer
 */

if (!defined('ABSPATH')) exit;

global $aib_builder_hook_suffix;

add_action('admin_menu', function() {
    global $aib_builder_hook_suffix;
    $aib_builder_hook_suffix = add_menu_page(
        'AI Blueprint',
        'AI Blueprint',
        'manage_options',
        'ai-blueprint-builder',
        function() {
            // Ensure no admin classes block the rendering grid layout
            echo '<div id="aib-dashboard-root" style="min-height: 80vh; width:100%;"></div>';
        },
        'dashicons-layout',
        58
    );
});

add_action('admin_enqueue_scripts', function($hook) {
    global $aib_builder_hook_suffix;
    if ($hook !== $aib_builder_hook_suffix) return;

    wp_enqueue_script(
        'aib-builder-script',
        plugins_url('dist/assets/index.js', __FILE__),
        array(),
        time(), // Bust local browser storage cache immediately
        true
    );
});

// CRITICAL ATTACHMENT ACTION: Forces WordPress to allow the script tag to run
add_filter('script_loader_tag', function($tag, $handle, $src) {
    if ('aib-builder-script' !== $handle) {
        return $tag;
    }
    // Inject type="module" directly into the final DOM string layout output
    return '<script type="module" src="' . esc_url($src) . '"></script>';
}, 10, 3);

