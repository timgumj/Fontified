<?php
if (!defined('ABSPATH')) {
  exit;
}

if (!function_exists('fontified_register_admin_menu')) {
  /**
   * Register Fontified admin page for managing custom font uploads.
   */
  function fontified_register_admin_menu()
  {
    if (!current_user_can('manage_options')) {
      return;
    }

    add_menu_page(
      __('Fontified Fonts', 'fontified'),
      __('Fontified', 'fontified'),
      'manage_options',
      'fontified-font-upload',
      'fontified_render_font_upload_page',
      'dashicons-editor-textcolor',
      58
    );
  }
}
add_action('admin_menu', 'fontified_register_admin_menu');

if (!function_exists('fontified_render_font_upload_page')) {
  /**
   * Render admin UI for uploading and managing custom fonts.
   */
  function fontified_render_font_upload_page()
  {
    if (!current_user_can('manage_options')) {
      wp_die(__('You do not have permission to access this page.', 'fontified'));
    }

    $fonts = fontified_get_imported_fonts();
    $allowed = fontified_allowed_font_mimes();
    $notice_code = isset($_GET['fontified_notice']) ? sanitize_key($_GET['fontified_notice']) : '';
    $notice_msg  = '';

    if ($notice_code === 'uploaded') {
      $font_param = isset($_GET['fontified_font']) ? wp_unslash($_GET['fontified_font']) : '';
      $font_name = $font_param !== '' ? sanitize_text_field(rawurldecode($font_param)) : '';
      if ($font_name) {
        /* translators: %s: font name */
        $notice_msg = sprintf(__('Font "%s" uploaded successfully.', 'fontified'), $font_name);
      } else {
        $notice_msg = __('Font uploaded successfully.', 'fontified');
      }
    } elseif ($notice_code === 'deleted') {
      $font_param = isset($_GET['fontified_font']) ? wp_unslash($_GET['fontified_font']) : '';
      $font_name = $font_param !== '' ? sanitize_text_field(rawurldecode($font_param)) : '';
      if ($font_name) {
        /* translators: %s: font name */
        $notice_msg = sprintf(__('Font "%s" removed.', 'fontified'), $font_name);
      } else {
        $notice_msg = __('Font removed.', 'fontified');
      }
    } elseif ($notice_code === 'error') {
      $error_param = isset($_GET['fontified_error']) ? wp_unslash($_GET['fontified_error']) : '';
      $notice_msg = $error_param !== '' ? sanitize_text_field(rawurldecode($error_param)) : __('Something went wrong.', 'fontified');
    }

    ?>
    <div class="wrap">
      <style>
        .fontified-admin .fontified-chip{display:inline-flex;align-items:center;gap:6px;padding:2px 10px;border-radius:999px;background:#f1f5f9;margin:2px 6px 2px 0;font-size:13px;font-weight:600;color:#1f2937;}
        .fontified-admin .fontified-muted{color:#4b5563;font-size:12px;margin-top:4px;}
        .fontified-admin .fontified-meta{line-height:1.4;}
        .fontified-admin .fontified-meta strong{display:block;font-size:12px;color:#111827;text-transform:uppercase;letter-spacing:.04em;margin-bottom:2px;}
        .fontified-admin .fontified-font-table td{vertical-align:top;}
        .fontified-admin .fontified-font-name{font-size:15px;margin:0;font-weight:600;}
        .fontified-admin .fontified-font-slug{font-size:12px;color:#6b7280;margin-top:2px;}
      </style>
      <div class="fontified-admin">
      <h1><?php esc_html_e('Fontified Fonts', 'fontified'); ?></h1>
      <p><?php esc_html_e('Upload custom font files here to make them available inside the Divi builder.', 'fontified'); ?></p>

      <?php if ($notice_msg) : ?>
        <div class="notice notice-<?php echo $notice_code === 'error' ? 'error' : 'success'; ?> is-dismissible">
          <p><?php echo esc_html($notice_msg); ?></p>
        </div>
      <?php endif; ?>

      <h2><?php esc_html_e('Upload Font', 'fontified'); ?></h2>
      <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" enctype="multipart/form-data">
        <?php wp_nonce_field('fontified_upload_font', 'fontified_upload_nonce'); ?>
        <input type="hidden" name="action" value="fontified_upload_font" />

        <table class="form-table" role="presentation">
          <tbody>
            <tr>
              <th scope="row"><label for="fontified-font-name"><?php esc_html_e('Font name', 'fontified'); ?></label></th>
              <td>
                <input name="fontified_font_name" type="text" id="fontified-font-name" class="regular-text" required />
                <p class="description"><?php esc_html_e('This is the label that will appear inside Divi.', 'fontified'); ?></p>
              </td>
            </tr>
            <tr>
              <th scope="row"><label for="fontified-font-slug"><?php esc_html_e('Font slug (optional)', 'fontified'); ?></label></th>
              <td>
                <input name="fontified_font_slug" type="text" id="fontified-font-slug" class="regular-text" />
                <p class="description"><?php esc_html_e('Only set this if you need a custom identifier. Leave blank to use the font name automatically.', 'fontified'); ?></p>
              </td>
            </tr>
            <?php foreach ($allowed as $ext => $mime) : ?>
              <tr>
                <th scope="row"><label for="fontified-font-file-<?php echo esc_attr($ext); ?>"><?php printf(esc_html__('Upload .%1$s file', 'fontified'), esc_html($ext)); ?></label></th>
                <td>
                  <input type="file" id="fontified-font-file-<?php echo esc_attr($ext); ?>" name="fontified_font_file_<?php echo esc_attr($ext); ?>" accept=".<?php echo esc_attr($ext); ?>" />
                  <p class="description"><?php printf(esc_html__('Optional but recommended. MIME type: %1$s', 'fontified'), esc_html($mime)); ?></p>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>

        <?php submit_button(__('Upload font', 'fontified')); ?>
      </form>

      <hr />

      <h2><?php esc_html_e('Uploaded Fonts', 'fontified'); ?></h2>
      <?php if (empty($fonts)) : ?>
        <p><?php esc_html_e('No custom fonts uploaded yet.', 'fontified'); ?></p>
      <?php else : ?>
        <table class="widefat striped fontified-font-table">
          <thead>
            <tr>
              <th><?php esc_html_e('Font', 'fontified'); ?></th>
              <th><?php esc_html_e('Files', 'fontified'); ?></th>
              <th><?php esc_html_e('Activity', 'fontified'); ?></th>
              <th><?php esc_html_e('Actions', 'fontified'); ?></th>
            </tr>
          </thead>
          <tbody>
            <?php foreach ($fonts as $slug => $font) :
              $name = isset($font['name']) ? $font['name'] : $slug;
              $stored_slug = isset($font['slug']) && $font['slug'] ? $font['slug'] : (is_string($slug) ? $slug : sanitize_title($name));
              $files = isset($font['files']) && is_array($font['files']) ? $font['files'] : [];
              $uploaded_label = '';
              if (!empty($font['uploaded_at'])) {
                $uploaded_time = strtotime($font['uploaded_at']);
                if ($uploaded_time) {
                  $uploaded_label = wp_date(get_option('date_format') . ' ' . get_option('time_format'), $uploaded_time);
                }
              }
              $updated_label = '';
              if (!empty($font['updated_at'])) {
                $updated_time = strtotime($font['updated_at']);
                if ($updated_time) {
                  $updated_label = wp_date(get_option('date_format') . ' ' . get_option('time_format'), $updated_time);
                }
              }
              ?>
              <tr>
                <td>
                  <p class="fontified-font-name"><?php echo esc_html($name); ?></p>
                  <p class="fontified-font-slug"><?php esc_html_e('Slug:', 'fontified'); ?> <?php echo esc_html($stored_slug); ?></p>
                </td>
                <td>
                  <?php if (empty($files)) : ?>
                    <em class="fontified-muted"><?php esc_html_e('No files stored yet.', 'fontified'); ?></em>
                  <?php else : ?>
                    <?php foreach ($files as $ext => $url) : ?>
                      <span class="fontified-chip"><?php echo esc_html(strtoupper($ext)); ?></span>
                    <?php endforeach; ?>
                  <?php endif; ?>
                </td>
                <td class="fontified-meta">
                  <?php if ($uploaded_label) : ?>
                    <strong><?php esc_html_e('Added', 'fontified'); ?></strong>
                    <span class="fontified-muted"><?php echo esc_html($uploaded_label); ?></span>
                  <?php endif; ?>
                  <?php if ($updated_label && $updated_label !== $uploaded_label) : ?>
                    <strong><?php esc_html_e('Updated', 'fontified'); ?></strong>
                    <span class="fontified-muted"><?php echo esc_html($updated_label); ?></span>
                  <?php endif; ?>
                </td>
                <td>
                  <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
                    <?php wp_nonce_field('fontified_delete_font', 'fontified_delete_nonce'); ?>
                    <input type="hidden" name="action" value="fontified_delete_font" />
                    <input type="hidden" name="fontified_font_slug" value="<?php echo esc_attr($stored_slug); ?>" />
                    <?php submit_button(__('Delete', 'fontified'), 'delete', 'submit', false, ['onclick' => "return confirm('" . esc_js(__('Are you sure you want to remove this font?', 'fontified')) . "');"]); ?>
                  </form>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
        <p class="fontified-muted"><?php esc_html_e('Tip: If a font does not appear instantly inside Divi, clear the Divi static CSS cache or reload the builder.', 'fontified'); ?></p>
      <?php endif; ?>
    </div>
    </div>
    <?php
  }
}

if (!function_exists('fontified_handle_upload_font')) {
  /**
   * Handle font upload submission.
   */
  function fontified_handle_upload_font()
  {
    if (!current_user_can('manage_options')) {
      wp_die(__('You are not allowed to upload fonts.', 'fontified'));
    }

    if (!isset($_POST['fontified_upload_nonce']) || !wp_verify_nonce($_POST['fontified_upload_nonce'], 'fontified_upload_font')) {
      wp_die(__('Nonce verification failed. Please try again.', 'fontified'));
    }

    $font_name = isset($_POST['fontified_font_name']) ? sanitize_text_field(wp_unslash($_POST['fontified_font_name'])) : '';
    $slug_input = isset($_POST['fontified_font_slug']) ? sanitize_title(wp_unslash($_POST['fontified_font_slug'])) : '';

    if (!$font_name) {
      fontified_redirect_with_notice('error', __('Font name is required.', 'fontified'));
    }

    $slug = $slug_input ? $slug_input : sanitize_title($font_name);
    if (!$slug) {
      $slug = 'fontified-' . strtolower(wp_generate_password(8, false, false));
    }

    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/image.php';
    require_once ABSPATH . 'wp-admin/includes/media.php';

    $allowed = fontified_allowed_font_mimes();
    $uploaded_files = [];
    $attachment_ids = [];
    $errors = [];

    foreach ($allowed as $ext => $mime) {
      $field = 'fontified_font_file_' . $ext;
      if (empty($_FILES[$field]['name'])) {
        continue;
      }

      add_filter('upload_mimes', 'fontified_upload_mimes', 999);
      $attachment_id = media_handle_upload($field, 0);
      remove_filter('upload_mimes', 'fontified_upload_mimes', 999);

      if (is_wp_error($attachment_id)) {
        $errors[] = $attachment_id->get_error_message();
        continue;
      }

      $url = wp_get_attachment_url($attachment_id);
      if ($url) {
        $uploaded_files[$ext] = $url;
        $attachment_ids[$ext] = (int)$attachment_id;
      } else {
        $errors[] = sprintf(
          /* translators: %s: file extension */
          __('Could not determine URL for uploaded .%s file.', 'fontified'),
          $ext
        );
        wp_delete_attachment($attachment_id, true);
      }
    }

    if (!$uploaded_files) {
      if ($errors) {
        fontified_redirect_with_notice('error', implode(' ', $errors));
      }
      fontified_redirect_with_notice('error', __('Upload at least one font file.', 'fontified'));
    }

    $fonts = fontified_get_imported_fonts();
    if (!is_array($fonts)) {
      $fonts = [];
    }

    $existing = isset($fonts[$slug]) ? $fonts[$slug] : [];
    $existing_files = isset($existing['files']) && is_array($existing['files']) ? $existing['files'] : [];
    $existing_attachment_ids = isset($existing['attachments']) && is_array($existing['attachments']) ? $existing['attachments'] : [];

    foreach ($uploaded_files as $ext => $url) {
      if (isset($existing_files[$ext]) && isset($existing_attachment_ids[$ext])) {
        wp_delete_attachment((int)$existing_attachment_ids[$ext], true);
        unset($existing_files[$ext], $existing_attachment_ids[$ext]);
      }
    }

    $merged_files = array_filter(array_merge($existing_files, $uploaded_files), static function ($value) {
      return !empty($value);
    });
    $merged_attachments = array_filter(array_merge($existing_attachment_ids, $attachment_ids), static function ($value) {
      return !empty($value);
    });

    $fonts[$slug] = [
      'name'        => $font_name,
      'slug'        => $slug,
      'files'       => $merged_files,
      'attachments' => $merged_attachments,
      'styles'      => isset($existing['styles']) ? $existing['styles'] : '',
      'type'        => isset($existing['type']) ? $existing['type'] : '',
      'uploaded_at' => !empty($existing['uploaded_at']) ? $existing['uploaded_at'] : current_time('mysql'),
    ];

    if (!empty($existing)) {
      $fonts[$slug]['updated_at'] = current_time('mysql');
    } else {
      $fonts[$slug]['updated_at'] = $fonts[$slug]['uploaded_at'];
    }

    fontified_save_imported_fonts($fonts);
    fontified_flush_divi_builder_cache();

    fontified_redirect_with_notice('uploaded', $font_name);
  }
}
add_action('admin_post_fontified_upload_font', 'fontified_handle_upload_font');

if (!function_exists('fontified_handle_delete_font')) {
  /**
   * Handle deletion of uploaded fonts.
   */
  function fontified_handle_delete_font()
  {
    if (!current_user_can('manage_options')) {
      wp_die(__('You are not allowed to delete fonts.', 'fontified'));
    }

    if (!isset($_POST['fontified_delete_nonce']) || !wp_verify_nonce($_POST['fontified_delete_nonce'], 'fontified_delete_font')) {
      wp_die(__('Nonce verification failed. Please try again.', 'fontified'));
    }

    $slug = isset($_POST['fontified_font_slug']) ? sanitize_title(wp_unslash($_POST['fontified_font_slug'])) : '';
    if (!$slug) {
      fontified_redirect_with_notice('error', __('Missing font identifier.', 'fontified'));
    }

    $fonts = fontified_get_imported_fonts();
    $font = null;
    $font_key = $slug;

    if (isset($fonts[$slug])) {
      $font = $fonts[$slug];
    } else {
      foreach ($fonts as $key => $data) {
        if (!is_array($data)) {
          continue;
        }
        $item_slug = isset($data['slug']) ? $data['slug'] : '';
        if ($item_slug === $slug) {
          $font = $data;
          $font_key = $key;
          break;
        }
      }
    }

    if (!$font) {
      fontified_redirect_with_notice('error', __('Font not found.', 'fontified'));
    }
    if (!empty($font['attachments']) && is_array($font['attachments'])) {
      foreach ($font['attachments'] as $attachment_id) {
        $attachment_id = (int)$attachment_id;
        if ($attachment_id > 0) {
          wp_delete_attachment($attachment_id, true);
        }
      }
    }

    unset($fonts[$font_key]);
    fontified_save_imported_fonts($fonts);
    fontified_flush_divi_builder_cache();

    $name = isset($font['name']) ? $font['name'] : $slug;
    fontified_redirect_with_notice('deleted', $name);
  }
}
add_action('admin_post_fontified_delete_font', 'fontified_handle_delete_font');

if (!function_exists('fontified_redirect_with_notice')) {
  /**
   * Helper to handle redirects back to admin page with notice parameters.
   *
   * @param string $code Notice code.
   * @param string $message Optional message or font name.
   */
  function fontified_redirect_with_notice($code, $message = '')
  {
    $args = [
      'page' => 'fontified-font-upload',
      'fontified_notice' => $code,
    ];

    if ($code === 'error' && $message) {
      $args['fontified_error'] = rawurlencode($message);
    } elseif ($message) {
      $args['fontified_font'] = rawurlencode($message);
    }

    $redirect = add_query_arg($args, admin_url('admin.php'));
    wp_safe_redirect($redirect);
    exit;
  }
}
