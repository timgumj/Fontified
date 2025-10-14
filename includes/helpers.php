<?php
if (!defined('ABSPATH')) exit;

/**
 * Only allow logged-in users with 'edit_posts' (Editors/Admins) by default.
 * Change capability to 'manage_options' for Admin-only.
 */
function jwfp_user_can_use()
{
  return is_user_logged_in() && current_user_can('edit_posts');
}


function fontified_allowed_font_mimes() {
  return [
    'ttf' => 'application/x-font-ttf',
    'otf' => 'application/x-font-otf',
    'woff' => 'application/x-font-woff',
    'woff2' => 'application/x-font-woff2'
  ];
}

function fontified_upload_mimes($mimes) {
  if (!current_user_can('upload_files')) {
    return $mimes;
  }

  foreach (fontified_allowed_font_mimes() as $ext => $mime) {
    $mimes[$ext] = $mime;
  }

  return $mimes;
}

function fontified_fix_mime_type_ext($data, $file, $filename, $mimes) {
  if (empty($data['ext']) && !empty($filename)) {
    $ext = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
    $allowed = fontified_allowed_font_mimes();
    if (isset($allowed[$ext])) {
      $data['ext'] = $ext;
      $data['type'] = $allowed[$ext];
    }
  }
  return $data;
}

function fontified_supported_font_formats() {
  return array_keys(fontified_allowed_font_mimes());
}

function fontified_normalize_font_collection($fonts) {
  if (!is_array($fonts)) {
    return [];
  }

  $allowed = fontified_allowed_font_mimes();
  $normalized = [];

  foreach ($fonts as $key => $font) {
    if (!is_array($font)) {
      continue;
    }

    $raw_name = isset($font['name']) ? $font['name'] : '';
    $name = sanitize_text_field($raw_name);
    if ($name === '') {
      continue;
    }

    $slug_source = isset($font['slug']) && $font['slug'] !== '' ? $font['slug'] : (is_string($key) ? $key : $name);
    $slug = sanitize_title($slug_source);
    if ($slug === '') {
      $slug = sanitize_title($name);
    }
    if ($slug === '') {
      continue;
    }

    $files = [];
    if (!empty($font['files']) && is_array($font['files'])) {
      foreach ($font['files'] as $ext => $url) {
        $ext = strtolower((string)$ext);
        if (!isset($allowed[$ext])) {
          continue;
        }
        $url = esc_url_raw($url);
        if ($url === '') {
          continue;
        }
        $files[$ext] = $url;
      }
    }

    $attachments = [];
    if (!empty($font['attachments']) && is_array($font['attachments'])) {
      foreach ($font['attachments'] as $ext => $attachment_id) {
        $ext = strtolower((string)$ext);
        if (!isset($allowed[$ext])) {
          continue;
        }
        $attachments[$ext] = absint($attachment_id);
      }
    }

    $styles = isset($font['styles']) ? sanitize_text_field($font['styles']) : '';
    $type = isset($font['type']) ? sanitize_text_field($font['type']) : '';
    $uploaded_at = isset($font['uploaded_at']) ? sanitize_text_field($font['uploaded_at']) : '';
    $updated_at = isset($font['updated_at']) ? sanitize_text_field($font['updated_at']) : '';

    $normalized[$slug] = [
      'name'        => $name,
      'slug'        => $slug,
      'files'       => $files,
      'attachments' => $attachments,
      'styles'      => $styles,
      'type'        => $type,
      'uploaded_at' => $uploaded_at,
      'updated_at'  => $updated_at,
    ];
  }

  if (!empty($normalized)) {
    ksort($normalized, SORT_NATURAL | SORT_FLAG_CASE);
  }

  return $normalized;
}

function fontified_get_imported_fonts() {
  $fonts = get_option('fontified_imported_fonts', []);
  return fontified_normalize_font_collection($fonts);
}

function fontified_save_imported_fonts($fonts) {
  update_option('fontified_imported_fonts', fontified_normalize_font_collection($fonts), false);
}

function fontified_output_imported_fonts_css() {
  $fonts = fontified_get_imported_fonts();
  if (empty($fonts)) {
    return;
  }

  $rules = [];
  foreach ($fonts as $font) {
    if (empty($font['name']) || empty($font['files']) || !is_array($font['files'])) {
      continue;
    }
    $sources = [];
    foreach ([
      'woff2' => 'woff2',
      'woff'  => 'woff',
      'ttf'   => 'truetype',
      'otf'   => 'opentype'
    ] as $ext => $format) {
      if (!empty($font['files'][$ext])) {
        $sources[] = sprintf("url('%s') format('%s')", esc_url($font['files'][$ext]), $format);
      }
    }
    if (!$sources) {
      continue;
    }
    $rules[] = "@font-face{font-family:'" . esc_html($font['name']) . "';font-display:swap;src:" . implode(',', $sources) . ';}';
  }

  if ($rules) {
    echo '<style id="fontified-imported-fonts">' . implode('', $rules) . '</style>';
  }
}

function fontified_register_divi_fonts($fonts) {
  $custom = fontified_get_imported_fonts();
  foreach ($custom as $font) {
    if (empty($font['name'])) {
      continue;
    }
    $slug = isset($font['slug']) ? $font['slug'] : sanitize_title($font['name']);
    $fonts[$slug] = [
      'label' => $font['name'] . ' (Custom)',
      'stack' => '"' . $font['name'] . '", sans-serif',
      'include' => true
    ];
  }
  return $fonts;
}

function fontified_url_to_upload_path($url) {
  if (empty($url)) {
    return '';
  }

  $clean_url = preg_replace('#\?.*$#', '', $url);
  $uploads = wp_upload_dir();
  if (empty($uploads['baseurl']) || empty($uploads['basedir'])) {
    return '';
  }

  if (strpos($clean_url, $uploads['baseurl']) !== 0) {
    return '';
  }

  $relative = ltrim(substr($clean_url, strlen($uploads['baseurl'])), '/');
  if (!$relative) {
    return '';
  }

  $path = trailingslashit($uploads['basedir']) . $relative;
  $path = wp_normalize_path($path);

  return file_exists($path) ? $path : '';
}

function fontified_register_divi_custom_fonts($fonts) {
  $custom_fonts = fontified_get_imported_fonts();
  if (empty($custom_fonts)) {
    return $fonts;
  }

  $allowed_mimes = fontified_allowed_font_mimes();
  $defaults = [
    'styles' => '100,200,300,400,500,600,700,800,900',
    'type'   => 'sans-serif',
  ];

  foreach ($custom_fonts as $font) {
    if (empty($font['name']) || empty($font['files']) || !is_array($font['files'])) {
      continue;
    }

    $font_name = trim($font['name']);
    if ('' === $font_name) {
      continue;
    }

    $urls = [];
    foreach ($font['files'] as $ext => $url) {
      $ext = strtolower($ext);
      if (empty($url) || !isset($allowed_mimes[$ext])) {
        continue;
      }
      $urls[$ext] = esc_url_raw($url);
    }

    if (empty($urls)) {
      continue;
    }

    $file_paths = [];
    if (!empty($font['attachments']) && is_array($font['attachments'])) {
      foreach ($font['attachments'] as $ext => $attachment_id) {
        $ext = strtolower($ext);
        $attachment_id = (int) $attachment_id;
        if (!$attachment_id) {
          continue;
        }
        $path = get_attached_file($attachment_id);
        if ($path && file_exists($path)) {
          $file_paths[$ext] = wp_normalize_path($path);
        }
      }
    }

    foreach ($urls as $ext => $url) {
      if (!isset($file_paths[$ext])) {
        $path_from_url = fontified_url_to_upload_path($url);
        if ($path_from_url) {
          $file_paths[$ext] = $path_from_url;
        }
      }
    }

    $raw_styles = isset($font['styles']) ? strtolower(trim($font['styles'])) : '';
    if ($raw_styles === 'all') {
      $styles_value = 'all';
    } else {
      $styles_value = preg_replace('/[^0-9,]+/', '', $raw_styles);
      if ($styles_value === '') {
        $styles_value = $defaults['styles'];
      }
    }

    $type_value = isset($font['type']) && $font['type'] !== '' ? sanitize_text_field($font['type']) : $defaults['type'];

    $fonts[$font_name] = [
      'font_file' => $file_paths,
      'font_url'  => $urls,
      'styles'    => $styles_value,
      'type'      => $type_value,
    ];
  }

  return $fonts;
}
add_filter('et_builder_custom_fonts', 'fontified_register_divi_custom_fonts');

function fontified_flush_divi_builder_cache() {
  if (function_exists('et_fb_delete_builder_assets')) {
    et_fb_delete_builder_assets();
  }
}
