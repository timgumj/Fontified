<?php
if (!defined('ABSPATH')) exit;

/**
 * Server: full Google Fonts catalog + categories (no API key, cached 7 days).
 * Authorized users only — no nopriv handler.
 */
add_action('wp_ajax_jwfp_fonts_catalog', 'jwfp_fonts_catalog');

function jwfp_fonts_catalog()
{
  if (!jwfp_user_can_use()) {
    wp_send_json_error(['message' => 'Unauthorized'], 403);
  }
  check_ajax_referer('jwfp_nonce');

  $cached = get_transient('jwfp_gf_catalog_v3_widefix');
  if ($cached && is_array($cached)) {
    wp_send_json_success($cached);
  }

  $families = [];
  $cat_map  = [];

  $sources = [
    'https://gwfh.mranftl.com/api/fonts',
    'https://cdn.jsdelivr.net/gh/majodev/google-webfonts-helper@latest/api/fonts.json',
    'https://unpkg.com/@fontsource/metadata@latest/fonts/google/metadata.json',
  ];

  foreach ($sources as $url) {
    $res = wp_remote_get($url, ['timeout' => 20, 'redirection' => 3, 'sslverify' => true]);
    if (is_wp_error($res) || wp_remote_retrieve_response_code($res) !== 200) continue;
    $data = json_decode(wp_remote_retrieve_body($res), true);
    if (!$data) continue;

    if (isset($data[0]) && is_array($data[0])) {
      foreach ($data as $f) {
        $name = $f['family'] ?? $f['name'] ?? $f['id'] ?? '';
        $cat  = strtolower(trim((string)($f['category'] ?? '')));
        if ($name) $families[] = $name;
        if ($name && $cat) $cat_map[$name] = $cat;
      }
    } elseif (isset($data['fonts'])) {
      foreach ((array)$data['fonts'] as $f) {
        if (!empty($f['family'])) {
          $families[] = $f['family'];
          if (!empty($f['category'])) $cat_map[$f['family']] = strtolower(trim($f['category']));
        }
      }
    } else {
      $it = new RecursiveIteratorIterator(new RecursiveArrayIterator($data));
      $lastFamily = null;
      foreach ($it as $k => $v) {
        if ($k === 'family' && is_string($v)) {
          $lastFamily = $v;
          $families[] = $v;
        }
        if ($k === 'category' && is_string($v) && $lastFamily) {
          $cat_map[$lastFamily] = strtolower(trim($v));
        }
      }
    }
    if (count($families) > 900) break;
  }

  // Fill categories from fonts.google.com if weak coverage
  if (count($cat_map) < 300) {
    $res = wp_remote_get('https://fonts.google.com/metadata/fonts', ['timeout' => 20, 'sslverify' => true]);
    if (!is_wp_error($res) && wp_remote_retrieve_response_code($res) === 200) {
      $raw = wp_remote_retrieve_body($res);
      $raw = preg_replace('/^\)\]\}\'\n?/', '', $raw);
      $raw = preg_replace('/^while\(1\);\n?/', '', $raw);
      $json = json_decode($raw, true);
      if (!empty($json['familyMetadataList'])) {
        foreach ($json['familyMetadataList'] as $f) {
          $n = $f['family'] ?? '';
          $c = strtolower(trim((string)($f['category'] ?? '')));
          if ($n && !isset($cat_map[$n]) && $c) $cat_map[$n] = $c;
          if ($n) $families[] = $n;
        }
      }
    }
  }

  // Clean & dedupe
  $families = array_values(array_unique(array_map(function ($s) {
    return trim(str_replace(["'", '"'], '', (string)$s));
  }, $families)));

  // Fallback categories for popular fonts
  $fallback = [
    'Inter' => 'sans-serif',
    'Roboto' => 'sans-serif',
    'Open Sans' => 'sans-serif',
    'Lato' => 'sans-serif',
    'Poppins' => 'sans-serif',
    'Montserrat' => 'sans-serif',
    'Source Sans 3' => 'sans-serif',
    'Nunito' => 'sans-serif',
    'Work Sans' => 'sans-serif',
    'Raleway' => 'sans-serif',
    'Merriweather' => 'serif',
    'Playfair Display' => 'serif',
    'Libre Baskerville' => 'serif',
    'EB Garamond' => 'serif',
    'Lora' => 'serif',
    'Crimson Text' => 'serif',
    'Roboto Slab' => 'serif',
    'Cormorant Garamond' => 'serif',
    'Vollkorn' => 'serif',
    'Bitter' => 'serif',
    'Inconsolata' => 'monospace',
    'Source Code Pro' => 'monospace',
    'Space Mono' => 'monospace',
    'Pacifico' => 'handwriting',
    'Dancing Script' => 'handwriting',
    'Satisfy' => 'handwriting',
    'Oswald' => 'display',
    'Abril Fatface' => 'display',
    'Cinzel' => 'display',
    'Bebas Neue' => 'display'
  ];
  foreach ($fallback as $n => $c) if (!isset($cat_map[$n])) $cat_map[$n] = $c;

  if (empty($families)) {
    wp_send_json_error(['message' => 'Catalog fetch failed']);
  }

  $cats = [];
  foreach ($cat_map as $fam => $cat) {
    $cats[$cat][] = $fam;
  }
  foreach ($cats as $k => $arr) {
    sort($arr, SORT_NATURAL | SORT_FLAG_CASE);
  }

  $payload = [
    'families'   => $families,
    'categories' => $cats,
    'cat_map'    => $cat_map,
    'cached'     => false
  ];
  set_transient('jwfp_gf_catalog_v3_widefix', $payload, 7 * DAY_IN_SECONDS);
  wp_send_json_success($payload);
}
