<?php

/**
 * Plugin Name: Fontified - Divi Font Toolkit
 * Plugin URI: https://zorawebdesign.com/fortified-plugin/
 * Description: Upload custom fonts, preview and compare them in a floating tester, then sync the selections directly into the Divi Builder for immediate use in modules.
 * Version: 1.0.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Author: Julius Timgum
 * Author URI: https://zorawebdesign.com/
 * License: GPLv2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: fontified
 * Domain Path: /languages
 * Update URI: https://zorawebdesign.com/fortified-plugin/
 */

if (!defined('ABSPATH')) exit;

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------
define('FONTIFIED_VER', '1.0.0');
define('FONTIFIED_PATH', plugin_dir_path(__FILE__));
define('FONTIFIED_URL',  plugin_dir_url(__FILE__));

if (! defined('FONTIFIED_LANDING_URL')) {
  define('FONTIFIED_LANDING_URL', 'https://zorawebdesign.com/fortified-plugin/');
}

// -----------------------------------------------------------------------------
// i18n
// -----------------------------------------------------------------------------
add_action('plugins_loaded', function () {
  load_plugin_textdomain('fontified', false, dirname(plugin_basename(__FILE__)) . '/languages');
});

// -----------------------------------------------------------------------------
// Optional: Divi presence check (soft notice only)
// -----------------------------------------------------------------------------
function fontified_divi_available()
{
  return function_exists('et_core_is_builder_used_on_current_request')
    || class_exists('ET_Builder_Plugin')
    || function_exists('et_pb_is_pagebuilder_used');
}
add_action('admin_notices', function () {
  if (!current_user_can('edit_theme_options')) return; // keep light; your helpers can tighten caps
  if (!fontified_divi_available()) {
    echo '<div class="notice notice-warning is-dismissible"><p>'
      . esc_html__('Fontified is active, but Divi was not detected. Some features may not be available.', 'fontified')
      . '</p></div>';
  }
});

// -----------------------------------------------------------------------------
// Includes
// -----------------------------------------------------------------------------
require_once FONTIFIED_PATH . 'includes/helpers.php';
require_once FONTIFIED_PATH . 'includes/ajax-catalog.php';
require_once FONTIFIED_PATH . 'includes/admin-font-upload.php';

// -----------------------------------------------------------------------------
// Enqueue scripts/styles only for authorized users
// -----------------------------------------------------------------------------
function fontified_enqueue_assets()
{
  if (!function_exists('jwfp_user_can_use') || !jwfp_user_can_use()) return;

  // Allow site owners to disable the Google CDN loader (privacy) and use a local fallback.
  $load_remote_webfont = apply_filters('fontified_load_remote_webfont', true);

  if ($load_remote_webfont) {
    // WebFont Loader (Google CDN)
    wp_enqueue_script(
      'jwfp-webfont',
      'https://ajax.googleapis.com/ajax/libs/webfont/1.6.26/webfont.js',
      [],
      null,
      true
    );
  } else {
    // Local fallback (add this file if you prefer local)
    $local_webfont = FONTIFIED_URL . 'assets/vendor/webfontloader.js';
    wp_enqueue_script('jwfp-webfont', $local_webfont, [], FONTIFIED_VER, true);
  }

  // Plugin CSS
  wp_enqueue_style(
    'fontified-css',
    FONTIFIED_URL . 'assets/css/fontified.css',
    [],
    FONTIFIED_VER
  );

  // Plugin JS
  wp_enqueue_script(
    'fontified-js',
    FONTIFIED_URL . 'assets/js/fontified.js',
    [],
    FONTIFIED_VER,
    true
  );

  // Localize data for JS (AJAX URL + nonce)
  $imported_fonts = function_exists('fontified_get_imported_fonts')
    ? array_values((array) fontified_get_imported_fonts())
    : [];

  wp_localize_script('fontified-js', 'Fontified', [
    'ajax_url'       => admin_url('admin-ajax.php'),
    'nonce'          => wp_create_nonce('jwfp_nonce'),
    'importedFonts'  => $imported_fonts
  ]);
}
add_action('wp_enqueue_scripts', 'fontified_enqueue_assets');
add_action('admin_enqueue_scripts', 'fontified_enqueue_assets');

// -----------------------------------------------------------------------------
// Render UI (front + admin), authorized users only
// -----------------------------------------------------------------------------
function jwfp_render_ui()
{
  if (!function_exists('jwfp_user_can_use') || !jwfp_user_can_use()) return;

  // Provide $ajax_url to template if you still want it around for debugging
  $ajax_url = admin_url('admin-ajax.php');
  include FONTIFIED_PATH . 'templates/ui.php';
}
add_action('wp_footer', 'jwfp_render_ui', 5);
add_action('admin_footer', 'jwfp_render_ui', 5);

// -----------------------------------------------------------------------------
// Divi & other filters
// -----------------------------------------------------------------------------
add_filter('upload_mimes', 'fontified_upload_mimes');
add_filter('wp_check_filetype_and_ext', 'fontified_fix_mime_type_ext', 75, 4);
add_filter('et_pb_supported_font_formats', 'fontified_supported_font_formats');
add_filter('et_pb_get_google_fonts', 'fontified_register_divi_fonts');
add_action('wp_head', 'fontified_output_imported_fonts_css', 150);
add_action('admin_head', 'fontified_output_imported_fonts_css', 150);

// -----------------------------------------------------------------------------
// Plugins screen links (all to the single landing page)
// -----------------------------------------------------------------------------
add_filter('plugin_action_links_' . plugin_basename(__FILE__), function ($links) {
  $new = [
    'learn_more' => '<a target="_blank" rel="noopener" href="' . esc_url(FONTIFIED_LANDING_URL) . '">' . esc_html__('Learn more', 'fontified') . '</a>',
  ];
  return array_merge($new, $links);
});

add_filter('plugin_row_meta', function ($links, $file) {
  if ($file !== plugin_basename(__FILE__)) return $links;
  $links[] = '<a target="_blank" rel="noopener" href="' . esc_url(FONTIFIED_LANDING_URL) . '">' . esc_html__('Homepage', 'fontified') . '</a>';
  return $links;
}, 10, 2);
