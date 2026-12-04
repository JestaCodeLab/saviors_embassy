<?php
/**
 * Plugin Name: Saviors Embassy Content
 * Description: Events, sermons, series and giving details for the church website.
 * Version: 1.11.0
 * Requires at least: 6.4
 * Requires PHP: 7.4
 */

defined('ABSPATH') || exit;

/* ---------- Content types and fields ---------- */

function tse_types() {
    return [
        'tse_banner' => ['Banner', 'Home banners', 'tse_banner', 'dashicons-images-alt2', [
            'order' => ['Position (1 shows first)', 'number'],
            'eyebrow' => ['Small line above the heading', 'text'],
            'button_label' => ['Button text', 'text'],
            'button_link' => ['Button link, e.g. /events or https://…', 'link'],
            'second_label' => ['Second button text (optional)', 'text'],
            'second_link' => ['Second button link', 'link'],
        ]],
        'tse_short' => ['Short', 'Shorts', 'tse_short', 'dashicons-video-alt3', [
            'video' => ['Video file (MP4, vertical)', 'video'],
            'youtube' => ['…or a YouTube Shorts link', 'url'],
            'instagram' => ['…or an Instagram Reel link', 'url'],
            'tag' => ['Label, e.g. Skit', 'text'],
        ]],
        'tse_album' => ['Album', 'Gallery', 'tse_album', 'dashicons-format-gallery', [
            'date' => ['Date the photos were taken', 'date'],
            'gallery' => ['Photos', 'gallery'],
        ]],
        'tse_event' => ['Event', 'Events', 'tse_event', 'dashicons-calendar-alt', [
            'theme' => ['Theme', 'text'],
            'scripture' => ['Scripture reference', 'text'],
            'quote' => ['Scripture wording (KJV)', 'textarea'],
            'tag' => ['Label, e.g. Youth', 'text'],
            'start' => ['Starts (Ghana time)', 'datetime-local'],
            'end' => ['Ends', 'datetime-local'],
            'time_label' => ['Time as shown, e.g. 6:00PM each night', 'text'],
            'host' => ['Host', 'text'],
            'guest' => ['Guest minister', 'text'],
            'guest_title' => ["Guest's ministry / church", 'text'],
            'guest_photo' => ["Guest's photo link (copy from Media)", 'url'],
            'series' => ['Sermon series from this event', 'series'],
            'recap' => ['Recap, shown after the event', 'textarea'],
            'venue' => ['Venue', 'text'],
            'featured' => ['Feature on the home page', 'checkbox'],
            'programme' => ['Programme, one per line: Night 1 | Sun 6 Dec | 6:00PM · focus', 'textarea'],
            'gallery' => ['Gallery photos', 'gallery'],
        ]],
        'tse_sermon' => ['Sermon', 'Sermons', 'tse_sermon', 'dashicons-microphone', [
            'date' => ['Date preached', 'date'],
            'service' => ['Service', 'select', ['The Jesus Master Class', 'Gethsemane Experience', 'Voices in the Night', 'SECURE', 'Special programme']],
            'preacher' => ['Preacher', 'text'],
            'audiomack' => ['Audiomack link', 'url'],
            'series' => ['Series', 'series'],
            'part' => ['Part number in series', 'number'],
        ]],
        'tse_series' => ['Series', 'Sermon series', 'tse_sermon', 'dashicons-playlist-audio', [
            'badge' => ['Label on the card, e.g. 5 nights', 'text'],
        ]],
    ];
}

add_action('init', function () {
    foreach (tse_types() as $type => [$one, $many, $cap, $icon]) {
        register_post_type($type, [
            'labels' => ['name' => $many, 'singular_name' => $one, 'add_new_item' => "Add $one", 'edit_item' => "Edit $one"],
            'public' => false,
            'show_ui' => true,
            'menu_icon' => $icon,
            'supports' => ['title', 'editor', 'thumbnail'],
            'capability_type' => [$cap, $cap . 's'],
            'map_meta_cap' => true,
        ]);
    }
});

add_action('after_setup_theme', function () {
    add_theme_support('post-thumbnails');
}, 20);

/* ---------- Roles ---------- */

function tse_caps() {
    $caps = [];
    foreach (['tse_events', 'tse_sermons', 'tse_banners', 'tse_shorts', 'tse_albums'] as $plural) {
        foreach (['edit', 'edit_others', 'edit_published', 'edit_private', 'publish', 'read_private', 'delete', 'delete_others', 'delete_published', 'delete_private'] as $verb) {
            $caps["{$verb}_{$plural}"] = true;
        }
    }
    return $caps;
}

// Runs on activation and after the plugin is updated, so new permissions are applied.
add_action('init', function () {
    if (get_option('tse_roles_version') === '1.8.0') {
        return;
    }
    $media = tse_caps() + ['read' => true, 'upload_files' => true];
    remove_role('tse_media');
    add_role('tse_media', 'Media Team', $media);
    $admin = get_role('administrator');
    foreach (array_keys(tse_caps()) as $cap) {
        $admin->add_cap($cap);
    }
    update_option('tse_roles_version', '1.8.0');
});

/* ---------- Edit screens ---------- */

add_action('add_meta_boxes', function () {
    foreach (tse_types() as $type => $def) {
        if ($def[4]) {
            add_meta_box('tse_details', 'Details', 'tse_meta_box', $type, 'normal', 'high');
        }
    }
});

function tse_meta_box($post) {
    wp_nonce_field('tse_save', 'tse_nonce');
    foreach (tse_types()[$post->post_type][4] as $key => $field) {
        [$label, $kind] = $field;
        $value = (string) get_post_meta($post->ID, "tse_$key", true);
        $name = esc_attr("tse[$key]");
        echo '<p><label><strong>' . esc_html($label) . '</strong><br>';
        if ($kind === 'textarea') {
            echo "<textarea name=\"$name\" rows=\"5\" class=\"large-text\">" . esc_textarea($value) . '</textarea>';
        } elseif ($kind === 'checkbox') {
            echo "<input type=\"checkbox\" name=\"$name\" value=\"1\" " . checked($value, '1', false) . '>';
        } elseif ($kind === 'select' || $kind === 'series') {
            $options = ['' => '—'];
            if ($kind === 'select') {
                $options += array_combine($field[2], $field[2]);
            } else {
                foreach (get_posts(['post_type' => 'tse_series', 'numberposts' => -1]) as $s) {
                    $options[$s->post_name] = $s->post_title;
                }
            }
            echo "<select name=\"$name\">";
            foreach ($options as $v => $text) {
                echo '<option value="' . esc_attr($v) . '" ' . selected($value, $v, false) . '>' . esc_html($text) . '</option>';
            }
            echo '</select>';
        } elseif ($kind === 'video') {
            $current = $value ? wp_get_attachment_url(absint($value)) : '';
            echo "<input type=\"hidden\" id=\"tse_video\" name=\"$name\" value=\"" . esc_attr($value) . '">';
            echo '<button type="button" class="button" id="tse_video_pick">Choose video</button> ';
            echo '<button type="button" class="button-link" id="tse_video_clear">Remove</button> ';
            echo '<span id="tse_video_name">' . esc_html($current ? basename($current) : 'No video chosen') . '</span>';
        } elseif ($kind === 'gallery') {
            echo "<input type=\"hidden\" id=\"tse_gallery\" name=\"$name\" value=\"" . esc_attr($value) . '">';
            echo '<button type="button" class="button" id="tse_pick">Choose photos</button> ';
            echo '<span id="tse_count">' . count(array_filter(explode(',', $value))) . ' selected</span>';
        } else {
            echo '<input type="' . esc_attr($kind === 'link' ? 'text' : $kind) . "\" name=\"$name\" value=\"" . esc_attr($value) . '" class="regular-text">';
        }
        echo '</label></p>';
    }
}

add_action('admin_enqueue_scripts', function () {
    $screen = get_current_screen();
    if (!$screen || !in_array($screen->post_type, ['tse_event', 'tse_short', 'tse_album'], true) || $screen->base !== 'post') {
        return;
    }
    wp_enqueue_media();
    wp_add_inline_script('media-editor', <<<'JS'
jQuery(function ($) {
  $('#tse_pick').on('click', function () {
    var frame = wp.media({ title: 'Gallery photos', multiple: 'add', library: { type: 'image' } });
    frame.on('open', function () {
      $('#tse_gallery').val().split(',').filter(Boolean).forEach(function (id) {
        var a = wp.media.attachment(id); a.fetch(); frame.state().get('selection').add(a);
      });
    });
    frame.on('select', function () {
      var ids = frame.state().get('selection').map(function (a) { return a.id; });
      $('#tse_gallery').val(ids.join(','));
      $('#tse_count').text(ids.length + ' selected');
    });
    frame.open();
  });
  $('#tse_video_pick').on('click', function () {
    var frame = wp.media({ title: 'Short video', multiple: false, library: { type: 'video' } });
    frame.on('select', function () {
      var a = frame.state().get('selection').first().toJSON();
      $('#tse_video').val(a.id);
      $('#tse_video_name').text(a.filename);
    });
    frame.open();
  });
  $('#tse_video_clear').on('click', function () {
    $('#tse_video').val('');
    $('#tse_video_name').text('No video chosen');
  });
});
JS
    );
});

add_action('save_post', function ($id, $post) {
    $types = tse_types();
    if (!isset($types[$post->post_type], $_POST['tse_nonce'])
        || !wp_verify_nonce($_POST['tse_nonce'], 'tse_save')
        || !current_user_can('edit_post', $id)
        || wp_is_post_autosave($id)) {
        return;
    }
    $input = wp_unslash($_POST['tse'] ?? []);
    foreach ($types[$post->post_type][4] as $key => $field) {
        $raw = (string) ($input[$key] ?? '');
        if ($field[1] === 'textarea') {
            $value = sanitize_textarea_field($raw);
        } elseif ($field[1] === 'url' || $field[1] === 'link') {
            $value = esc_url_raw($raw);
        } else {
            $value = sanitize_text_field($raw);
        }
        update_post_meta($id, "tse_$key", $value);
    }
}, 10, 2);

/* ---------- Giving details (administrators only) ---------- */

function tse_giving_fields() {
    return [
        'momoNetwork' => 'MoMo network',
        'momoNumber' => 'MoMo number',
        'momoName' => 'MoMo account name',
        'bankName' => 'Bank',
        'bankBranch' => 'Branch',
        'bankAccountName' => 'Bank account name',
        'bankAccountNumber' => 'Account number',
        'partnerUrl' => 'Partner registration app link',
    ];
}

add_action('admin_init', function () {
    register_setting('tse_giving', 'tse_giving', ['sanitize_callback' => function ($input) {
        $out = [];
        foreach (tse_giving_fields() as $key => $label) {
            $raw = (string) ($input[$key] ?? '');
            $out[$key] = $key === 'partnerUrl' ? esc_url_raw($raw, ['https']) : sanitize_text_field($raw);
        }
        return $out;
    }]);
});

add_action('admin_menu', function () {
    add_options_page('Church giving details', 'Church giving', 'manage_options', 'tse-giving', function () {
        $saved = get_option('tse_giving', []);
        echo '<div class="wrap"><h1>Church giving details</h1><form method="post" action="options.php"><table class="form-table">';
        settings_fields('tse_giving');
        foreach (tse_giving_fields() as $key => $label) {
            echo '<tr><th><label for="' . esc_attr($key) . '">' . esc_html($label) . '</label></th><td><input class="regular-text" id="' . esc_attr($key) . '" name="tse_giving[' . esc_attr($key) . ']" value="' . esc_attr($saved[$key] ?? '') . '"></td></tr>';
        }
        echo '</table>';
        submit_button();
        echo '</form></div>';
    });
});

/* ---------- Pastor photo and personal word (Media Team and administrators) ---------- */

const TSE_PASTOR_CAP = 'edit_others_tse_events';

add_action('admin_init', function () {
    register_setting('tse_pastor', 'tse_pastor', ['sanitize_callback' => function ($input) {
        return [
            'photo' => absint($input['photo'] ?? 0),
            'word' => sanitize_textarea_field($input['word'] ?? ''),
            'bio' => sanitize_textarea_field($input['bio'] ?? ''),
        ];
    }]);
});

// Without this, only administrators could press Save.
add_filter('option_page_capability_tse_pastor', function () {
    return TSE_PASTOR_CAP;
});

add_action('admin_menu', function () {
    $hook = add_menu_page('Pastor', 'Pastor', TSE_PASTOR_CAP, 'tse-pastor', 'tse_pastor_page', 'dashicons-businessman');
    add_action("load-$hook", function () {
        add_action('admin_enqueue_scripts', function () {
            wp_enqueue_media();
            wp_add_inline_script('media-editor', <<<'JS'
jQuery(function ($) {
  $('#tse_photo_pick').on('click', function () {
    var frame = wp.media({ title: "Pastor's photo", multiple: false, library: { type: 'image' } });
    frame.on('select', function () {
      var a = frame.state().get('selection').first().toJSON();
      $('#tse_photo').val(a.id);
      $('#tse_photo_preview').attr('src', a.url).show();
    });
    frame.open();
  });
  $('#tse_photo_clear').on('click', function () {
    $('#tse_photo').val('');
    $('#tse_photo_preview').hide();
  });
});
JS
            );
        });
    });
});

function tse_pastor_page() {
    $saved = (array) get_option('tse_pastor', []);
    $photo = absint($saved['photo'] ?? 0);
    $src = $photo ? wp_get_attachment_image_url($photo, 'medium') : '';
    echo '<div class="wrap"><h1>Pastor</h1>';
    settings_errors();
    echo '<form method="post" action="options.php">';
    settings_fields('tse_pastor');
    echo '<table class="form-table"><tr><th>Photo</th><td>';
    echo '<img id="tse_photo_preview" src="' . esc_url($src) . '" alt="" style="max-width:200px;display:' . ($src ? 'block' : 'none') . ';margin-bottom:8px">';
    echo '<input type="hidden" id="tse_photo" name="tse_pastor[photo]" value="' . esc_attr($photo ?: '') . '">';
    echo '<button type="button" class="button" id="tse_photo_pick">Choose photo</button> ';
    echo '<button type="button" class="button-link" id="tse_photo_clear">Remove</button>';
    echo '<p class="description">A portrait works best, about 800 × 1000.</p></td></tr>';
    echo '<tr><th><label for="tse_word">Personal word</label></th><td>';
    echo '<textarea id="tse_word" name="tse_pastor[word]" rows="6" class="large-text">' . esc_textarea($saved['word'] ?? '') . '</textarea>';
    echo '</td></tr>';
    echo '<tr><th><label for="tse_bio">Biography</label></th><td>';
    echo '<textarea id="tse_bio" name="tse_pastor[bio]" rows="10" class="large-text">' . esc_textarea($saved['bio'] ?? '') . '</textarea>';
    echo '<p class="description">Shown on the About page: calling, family and ministry journey.</p>';
    echo '</td></tr></table>';
    submit_button();
    echo '</form></div>';
}

function tse_pastor() {
    $saved = (array) get_option('tse_pastor', []);
    $photo = absint($saved['photo'] ?? 0);
    return [
        'photo' => ($photo ? wp_get_attachment_image_url($photo, 'large') : '') ?: '',
        'word' => (string) ($saved['word'] ?? ''),
        'bio' => (string) ($saved['bio'] ?? ''),
    ];
}

/* ---------- Church logo on the WordPress login screen ---------- */

add_action('login_enqueue_scripts', function () {
    $logo = esc_url(plugins_url('logo.png', __FILE__));
    echo "<style>#login h1 a, .login h1 a { background-image: url('$logo'); background-size: contain; width: 120px; height: 120px; }</style>";
});

// Clicking the logo goes to the church website instead of wordpress.org.
add_filter('login_headerurl', function () {
    return defined('TSE_SITE_URL') ? TSE_SITE_URL : home_url('/');
});

add_filter('login_headertext', function () {
    return get_bloginfo('name');
});

/* ---------- Cover pictures for Instagram Reels ---------- */

// When a short has an Instagram link but no cover, save the Reel's public preview
// picture into the Media Library. Instagram may refuse; then upload a cover by hand.
function tse_fetch_reel_cover($id) {
    $link = (string) get_post_meta($id, 'tse_instagram', true);
    if (has_post_thumbnail($id) || !preg_match('~^https://(www\.)?instagram\.com/([\w.]+/)?(reels?|p|tv)/[\w-]+~', $link)) {
        return;
    }
    $page = wp_safe_remote_get($link, ['timeout' => 10, 'redirection' => 3]);
    if (is_wp_error($page) || !preg_match('~<meta property="og:image" content="([^"]+)"~', wp_remote_retrieve_body($page), $m)) {
        return;
    }
    $image = html_entity_decode($m[1], ENT_QUOTES);
    $host = (string) wp_parse_url($image, PHP_URL_HOST);
    if (!preg_match('~(^|\.)(cdninstagram\.com|fbcdn\.net)$~', $host)) {
        return;
    }
    require_once ABSPATH . 'wp-admin/includes/media.php';
    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/image.php';

    $file = download_url($image, 15);
    if (is_wp_error($file)) {
        return;
    }
    // Instagram's addresses do not end in a plain file name, so give it one.
    $attachment = media_handle_sideload(['name' => "reel-$id.jpg", 'tmp_name' => $file], $id);
    if (is_wp_error($attachment)) {
        wp_delete_file($file);
        return;
    }
    set_post_thumbnail($id, $attachment);
}

// Runs after the fields and any chosen Featured image are saved.
add_action('wp_after_insert_post', function ($id, $post) {
    if ($post->post_type === 'tse_short' && $post->post_status === 'publish') {
        tse_fetch_reel_cover($id);
    }
}, 10, 2);

/* ---------- Banner picture, cropped to the banner's shape before it is used ---------- */

// Each banner has a wide picture for computers and an optional tall one for phones.
function tse_banner_sizes() {
    return [
        'web' => ['label' => 'Web (wide)', 'width' => 1920, 'height' => 900],
        'mobile' => ['label' => 'Phone (tall)', 'width' => 1080, 'height' => 1500],
    ];
}

// Replaces the standard Featured image box on banners.
add_action('add_meta_boxes_tse_banner', function () {
    remove_meta_box('postimagediv', 'tse_banner', 'side');
    add_meta_box('tse_banner_image', 'Banner pictures', 'tse_banner_image_box', 'tse_banner', 'side', 'high');
});

function tse_banner_image_box($post) {
    $ids = [
        'web' => (int) get_post_thumbnail_id($post),
        'mobile' => (int) get_post_meta($post->ID, 'tse_mobile_image', true),
    ];
    foreach (tse_banner_sizes() as $key => $size) {
        $id = $ids[$key];
        $src = $id ? wp_get_attachment_image_url($id, 'medium_large') : '';
        echo '<div class="tse-banner-picture" data-size="' . esc_attr($key) . '" style="margin-bottom:16px">';
        echo '<p><strong>' . esc_html($size['label']) . '</strong><br><span class="description">' . (int) $size['width'] . ' × ' . (int) $size['height'] . ' or larger</span></p>';
        echo '<img src="' . esc_url($src) . '" alt="" style="max-width:100%;max-height:240px;margin-bottom:8px;display:' . ($src ? 'block' : 'none') . '">';
        echo '<input type="hidden" name="tse_banner_image[' . esc_attr($key) . ']" value="' . esc_attr($id ?: '') . '">';
        echo '<button type="button" class="button tse-pick">Choose and crop</button> ';
        echo '<button type="button" class="button-link tse-clear">Remove</button></div>';
    }
    echo '<p class="description">Without a phone picture, phones show the middle of the web picture. Press Update after cropping.</p>';
}

add_action('admin_enqueue_scripts', function () {
    $screen = get_current_screen();
    if (!$screen || $screen->post_type !== 'tse_banner' || $screen->base !== 'post') {
        return;
    }
    wp_enqueue_media();
    wp_enqueue_script('imgareaselect');
    wp_enqueue_style('imgareaselect');
    $config = wp_json_encode([
        'sizes' => tse_banner_sizes(),
        'nonce' => wp_create_nonce('tse_crop_banner'),
    ]);
    wp_add_inline_script('media-editor', "var tseBanner = $config;");
    wp_add_inline_script('media-editor', <<<'JS'
jQuery(function ($) {
  var Cropper = wp.media.controller.Cropper.extend({
    doCrop: function (attachment) {
      return wp.ajax.post('tse_crop_banner', { nonce: tseBanner.nonce, size: this.get('size'), id: attachment.get('id'), crop: attachment.get('cropDetails') });
    }
  });
  $('.tse-banner-picture').each(function () {
    var box = $(this), key = box.data('size'), size = tseBanner.sizes[key];
    // The largest centred area of this picture's shape.
    function selectOptions(attachment) {
      var w = attachment.get('width'), h = attachment.get('height'), ratio = size.width / size.height;
      var cw = Math.min(w, h * ratio), ch = cw / ratio, x = (w - cw) / 2, y = (h - ch) / 2;
      return {
        handles: true, keys: true, instance: true, persistent: true,
        imageWidth: w, imageHeight: h, aspectRatio: size.width + ':' + size.height,
        x1: x, y1: y, x2: x + cw, y2: y + ch
      };
    }
    box.find('.tse-pick').on('click', function () {
      var frame = wp.media({
        button: { text: 'Crop picture', close: false },
        states: [
          new wp.media.controller.Library({ title: size.label + ': choose picture', library: wp.media.query({ type: 'image' }), multiple: false, date: false }),
          new Cropper({ title: size.label + ': crop picture', size: key, imgSelectOptions: selectOptions })
        ]
      });
      frame.on('select', function () { frame.setState('cropper'); });
      frame.on('cropped', function (image) {
        box.find('input').val(image.id);
        box.find('img').attr('src', image.url).show();
      });
      frame.on('content:error:crop', function () {
        window.alert('The picture could not be cropped. Try a JPG or PNG file.');
        frame.close();
      });
      frame.open();
    });
    box.find('.tse-clear').on('click', function () {
      box.find('input').val('');
      box.find('img').hide();
    });
  });
});
JS
    );
});

// Saves the cropped copy as a new picture; the original stays in the Media Library.
// WordPress's own cropper needs post-editing rights that the Media Team does not have.
add_action('wp_ajax_tse_crop_banner', function () {
    check_ajax_referer('tse_crop_banner', 'nonce');
    $id = absint($_POST['id'] ?? 0);
    if (!current_user_can('edit_tse_banners') || !current_user_can('upload_files') || !wp_attachment_is_image($id)) {
        wp_send_json_error(null, 403);
    }
    $size = tse_banner_sizes()[sanitize_key($_POST['size'] ?? '')] ?? null;
    if (!$size) {
        wp_send_json_error();
    }
    $crop = array_map('floatval', (array) ($_POST['crop'] ?? []));
    $x = (int) max(0, $crop['x1'] ?? 0);
    $y = (int) max(0, $crop['y1'] ?? 0);
    $w = (int) ($crop['width'] ?? 0);
    $h = (int) ($crop['height'] ?? 0);
    if ($w < 1 || $h < 1) {
        wp_send_json_error();
    }
    require_once ABSPATH . 'wp-admin/includes/image.php';
    // Never enlarge a small picture.
    $width = min($w, $size['width']);
    $file = wp_crop_image($id, $x, $y, $w, $h, $width, (int) round($width * $h / $w));
    if (!$file || is_wp_error($file)) {
        wp_send_json_error();
    }
    $new = wp_insert_attachment([
        'post_title' => get_the_title($id) . ' (banner)',
        'post_mime_type' => wp_get_image_mime($file),
        'post_status' => 'inherit',
    ], $file, 0, true);
    if (is_wp_error($new)) {
        wp_send_json_error();
    }
    wp_update_attachment_metadata($new, wp_generate_attachment_metadata($new, $file));
    wp_send_json_success(wp_prepare_attachment_for_js($new));
});

add_action('save_post_tse_banner', function ($id) {
    if (!isset($_POST['tse_banner_image'], $_POST['tse_nonce'])
        || !wp_verify_nonce($_POST['tse_nonce'], 'tse_save')
        || !current_user_can('edit_post', $id)) {
        return;
    }
    $images = array_map('absint', (array) wp_unslash($_POST['tse_banner_image']));
    if (!empty($images['web'])) {
        set_post_thumbnail($id, $images['web']);
    } else {
        delete_post_thumbnail($id);
    }
    update_post_meta($id, 'tse_mobile_image', $images['mobile'] ?? 0);
});

/* ---------- Public read-only feed ---------- */

function tse_text($post) {
    return trim(wp_specialchars_decode(wp_strip_all_tags(strip_shortcodes($post->post_content)), ENT_QUOTES));
}

function tse_title($post) {
    return wp_specialchars_decode($post->post_title, ENT_QUOTES);
}

function tse_posts($type, $limit) {
    return get_posts(['post_type' => $type, 'post_status' => 'publish', 'numberposts' => $limit, 'has_password' => false]);
}

function tse_photos($ids, $title) {
    $photos = [];
    foreach (array_filter(array_map('absint', explode(',', (string) $ids))) as $img) {
        $src = wp_get_attachment_image_url($img, 'large');
        if ($src) {
            $photos[] = [
                'src' => $src,
                'thumb' => wp_get_attachment_image_url($img, 'medium_large') ?: $src,
                'alt' => get_post_meta($img, '_wp_attachment_image_alt', true) ?: "$title photo",
            ];
        }
    }
    return $photos;
}

function tse_content() {
    $events = array_map(function ($p) {
        $m = function ($k) use ($p) { return (string) get_post_meta($p->ID, "tse_$k", true); };
        $start = $m('start') ?: get_post_time('Y-m-d\TH:i', true, $p);
        $programme = [];
        foreach (array_filter(array_map('trim', explode("\n", $m('programme')))) as $line) {
            $parts = array_map('trim', explode('|', $line, 3));
            $programme[] = ['title' => $parts[0], 'date' => $parts[1] ?? '', 'detail' => $parts[2] ?? ''];
        }
        $gallery = tse_photos($m('gallery'), tse_title($p));
        return [
            'slug' => $p->post_name,
            'title' => tse_title($p),
            'theme' => $m('theme'),
            'scripture' => $m('scripture'),
            'quote' => $m('quote'),
            'tag' => $m('tag'),
            'recap' => $m('recap'),
            'guestTitle' => $m('guest_title'),
            'guestPhoto' => $m('guest_photo'),
            'series' => $m('series'),
            'description' => tse_text($p),
            'startsAt' => $start . ':00Z',
            'endsAt' => ($m('end') ?: $start) . ':00Z',
            'timeLabel' => $m('time_label'),
            'host' => $m('host'),
            'guest' => $m('guest'),
            'venue' => $m('venue') ?: 'The Empire of Grace',
            'flyer' => get_the_post_thumbnail_url($p, 'large') ?: '',
            'featured' => $m('featured') === '1',
            'programme' => $programme,
            'gallery' => $gallery,
        ];
    }, tse_posts('tse_event', 100));

    $sermons = array_map(function ($p) {
        $m = function ($k) use ($p) { return (string) get_post_meta($p->ID, "tse_$k", true); };
        return [
            'id' => (string) $p->ID,
            'title' => tse_title($p),
            'date' => $m('date') ?: get_post_time('Y-m-d', true, $p),
            'service' => $m('service'),
            'preacher' => $m('preacher'),
            'audiomackUrl' => $m('audiomack'),
            'image' => get_the_post_thumbnail_url($p, 'medium_large') ?: '',
            'series' => $m('series'),
            'part' => (int) $m('part'),
        ];
    }, tse_posts('tse_sermon', 300));

    $series = array_map(function ($p) {
        return [
            'slug' => $p->post_name,
            'title' => tse_title($p),
            'description' => tse_text($p),
            'image' => get_the_post_thumbnail_url($p, 'large') ?: '',
            'badge' => (string) get_post_meta($p->ID, 'tse_badge', true),
        ];
    }, tse_posts('tse_series', 100));

    $banner_posts = tse_posts('tse_banner', 20);
    usort($banner_posts, function ($a, $b) {
        return (int) get_post_meta($a->ID, 'tse_order', true) <=> (int) get_post_meta($b->ID, 'tse_order', true);
    });
    $banners = array_map(function ($p) {
        $m = function ($k) use ($p) { return (string) get_post_meta($p->ID, "tse_$k", true); };
        return [
            'eyebrow' => $m('eyebrow'),
            'title' => tse_title($p),
            'text' => tse_text($p),
            'image' => get_the_post_thumbnail_url($p, 'full') ?: '',
            'mobileImage' => wp_get_attachment_image_url((int) $m('mobile_image'), 'full') ?: '',
            'buttonLabel' => $m('button_label'),
            'buttonLink' => $m('button_link'),
            'secondLabel' => $m('second_label'),
            'secondLink' => $m('second_link'),
        ];
    }, array_slice($banner_posts, 0, 3));

    $giving = array_merge(array_fill_keys(array_keys(tse_giving_fields()), ''), (array) get_option('tse_giving', []));

    $shorts = array_map(function ($p) {
        $video = absint(get_post_meta($p->ID, 'tse_video', true));
        return [
            'id' => (string) $p->ID,
            'title' => tse_title($p),
            'tag' => (string) get_post_meta($p->ID, 'tse_tag', true) ?: 'Skit',
            'poster' => get_the_post_thumbnail_url($p, 'large') ?: '',
            'video' => ($video ? wp_get_attachment_url($video) : '') ?: '',
            'youtube' => (string) get_post_meta($p->ID, 'tse_youtube', true),
            'instagram' => (string) get_post_meta($p->ID, 'tse_instagram', true),
        ];
    }, tse_posts('tse_short', 100));

    $albums = array_map(function ($p) {
        return [
            'slug' => $p->post_name,
            'title' => tse_title($p),
            'date' => (string) get_post_meta($p->ID, 'tse_date', true) ?: get_post_time('Y-m-d', true, $p),
            'cover' => get_the_post_thumbnail_url($p, 'medium_large') ?: '',
            'photos' => tse_photos(get_post_meta($p->ID, 'tse_gallery', true), tse_title($p)),
        ];
    }, tse_posts('tse_album', 100));

    $pastor = tse_pastor();

    return compact('albums', 'shorts', 'pastor', 'banners', 'events', 'sermons', 'series', 'giving');
}

add_action('rest_api_init', function () {
    register_rest_route('tse/v1', '/content', [
        'methods' => 'GET',
        'callback' => 'tse_content',
        'permission_callback' => '__return_true', // only data that is shown on the public site
    ]);
});

/* ---------- Tell the website when something changes ---------- */

function tse_queue_refresh() {
    static $queued = false;
    if ($queued || !defined('TSE_SITE_URL') || !defined('TSE_REVALIDATE_SECRET')) {
        return;
    }
    $queued = true;
    // Run at shutdown so custom fields are saved before the site fetches them.
    add_action('shutdown', function () {
        wp_remote_post(rtrim(TSE_SITE_URL, '/') . '/api/revalidate', [
            'headers' => ['x-tse-secret' => TSE_REVALIDATE_SECRET],
            'timeout' => 5,
        ]);
    });
}

function tse_refresh_if_ours($id) {
    if (isset(tse_types()[get_post_type($id)])) {
        tse_queue_refresh();
    }
}

add_action('save_post', 'tse_refresh_if_ours');
add_action('before_delete_post', 'tse_refresh_if_ours');
add_action('trashed_post', 'tse_refresh_if_ours');
add_action('add_option_tse_pastor', 'tse_queue_refresh');
add_action('update_option_tse_pastor', 'tse_queue_refresh');
add_action('add_option_tse_giving', 'tse_queue_refresh');
add_action('update_option_tse_giving', 'tse_queue_refresh');
