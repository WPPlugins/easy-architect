<?php
/**
 * Easy Image Block - Server-side render
 * 
 * @param array    $attributes Block attributes
 * @param string   $content    Block content (not used for dynamic blocks)
 * @param WP_Block $block      Block instance
 */

// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}

// Extract attributes with defaults
$url = $attributes['url'] ?? '';
$alt = $attributes['alt'] ?? '';
$caption = $attributes['caption'] ?? '';
$show_caption = isset($attributes['showCaption']) ? (bool) $attributes['showCaption'] : false;
$align = $attributes['align'] ?? '';
$href = $attributes['href'] ?? '';
$rel = $attributes['rel'] ?? '';
$link_class = $attributes['linkClass'] ?? '';
$width = $attributes['width'] ?? '';
$height = $attributes['height'] ?? '';
$aspect_ratio = $attributes['aspectRatio'] ?? '';
$scale = $attributes['scale'] ?? '';
$id = $attributes['id'] ?? '';
$link_target = $attributes['linkTarget'] ?? '';
$size_slug = $attributes['sizeSlug'] ?? '';
$title = $attributes['title'] ?? '';

// **ULTRA-SIMPLE: Just add our identification class**
$wrapper_attributes = ['class' => 'easy-architect-meta'];

// Keep only image-specific styles
$image_styles = [];
if ($aspect_ratio) {
    $image_styles[] = "aspect-ratio: {$aspect_ratio}";
}
if ($scale) {
    $image_styles[] = "object-fit: {$scale}";
}
if ($width) {
    $image_styles[] = "width: {$width}" . (is_numeric($width) ? 'px' : '');
}
if ($height) {
    $image_styles[] = "height: {$height}" . (is_numeric($height) ? 'px' : '');
}

// Check for meta binding on id
$has_id_binding = !empty($attributes['metadata']['bindings']['id']['args']['key']);
$meta_key = $has_id_binding ? $attributes['metadata']['bindings']['id']['args']['key'] : '';

// Get the image ID - either from attribute or meta binding
$image_id = '';
if ($has_id_binding && $meta_key) {
    $image_id = get_post_meta(get_the_ID(), $meta_key, true);
    $image_id = $image_id ? (int) $image_id : 0;
} else {
    $image_id = $id ? (int) $id : 0;
}

// If we have an image ID but no URL, get the image from WordPress
if ($image_id && empty($url)) {
    $size = $size_slug ?: 'large';
    $image_data = wp_get_attachment_image_src($image_id, $size);
    if ($image_data) {
        $url = $image_data[0];
        $width = $width ?: $image_data[1];
        $height = $height ?: $image_data[2];
    }
    // Get alt text if not set
    if (!$alt) {
        $alt = get_post_meta($image_id, '_wp_attachment_image_alt', true);
    }
    // Get title if not set
    if (!$title) {
        $attachment = get_post($image_id);
        $title = $attachment ? $attachment->post_title : '';
    }
}

// Early return only if we have neither URL nor valid image ID
if (empty($url) && !$image_id) {
    ?>
    <div <?php echo get_block_wrapper_attributes([
        'class' => 'easy-architect-meta'
    ]); ?>></div>
    <?php
    return;
}

// Let WordPress build the entire image**
if ($image_id) {
    $size = $size_slug ?: 'large';
    
    // Let wp_get_attachment_image handle classes**
    $img_attrs = [
        'alt' => $alt,
        'title' => $title,
        'loading' => 'lazy',
        'decoding' => 'async'
    ];
    
    // Build only the visual styles we want on the image
    $image_styles = [];
    
    // Functional styles
    if ($aspect_ratio) $image_styles[] = "aspect-ratio: {$aspect_ratio}";
    if ($scale) $image_styles[] = "object-fit: {$scale}";
    if ($width) $image_styles[] = "width: {$width}" . (is_numeric($width) ? 'px' : '');
    if ($height) $image_styles[] = "height: {$height}" . (is_numeric($height) ? 'px' : '');
    
    // **SMART: Only extract visual CSS properties**
    if (!empty($attributes['style'])) {
        $style_result = wp_style_engine_get_styles($attributes['style']);
        if (!empty($style_result['css'])) {
            $css = $style_result['css'];
            
            // Extract only visual styles (exclude layout styles like margin/padding)
            $css_parts = explode(';', $css);
            foreach ($css_parts as $part) {
                $part = trim($part);
                if (empty($part)) continue;
                
                // Skip layout properties - these belong on the figure
                if (strpos($part, 'margin') === 0 || strpos($part, 'padding') === 0) {
                    continue;
                }
                
                // Include visual properties on the image
                if (strpos($part, 'border') === 0 || 
                    strpos($part, 'box-shadow') === 0 || 
                    strpos($part, 'filter') === 0) {
                    $image_styles[] = $part;
                }
            }
        }
    }
    
    if (!empty($image_styles)) {
        $img_attrs['style'] = implode('; ', $image_styles);
    }
    
    $image_html = wp_get_attachment_image($image_id, $size, false, $img_attrs);
    
} else {
    // Fallback for when we only have URL
    $image_html = sprintf(
        '<img src="%s" alt="%s"%s%s />',
        esc_url($url),
        esc_attr($alt),
        !empty($image_styles) ? ' style="' . esc_attr(implode('; ', $image_styles)) . '"' : '',
        ' decoding="async"'
    );
}

// Wrap in link if href is set
if ($href) {
    $link_attrs = [];
    if ($link_class) {
        $link_attrs[] = 'class="' . esc_attr($link_class) . '"';
    }
    if ($link_target) {
        $link_attrs[] = 'target="' . esc_attr($link_target) . '"';
    }
    if ($rel) {
        $link_attrs[] = 'rel="' . esc_attr($rel) . '"';
    }
    
    $image_html = sprintf(
        '<a href="%s"%s>%s</a>',
        esc_url($href),
        !empty($link_attrs) ? ' ' . implode(' ', $link_attrs) : '',
        $image_html
    );
}

// Build caption
$caption_html = '';
if ($show_caption) {
    if (!empty($caption)) {
        // Use custom caption from attributes
        $caption_html = sprintf(
            '<figcaption class="wp-element-caption">%s</figcaption>',
            wp_kses_post($caption)
        );
    } elseif ($image_id) {
        // Fallback to media caption if available
        $media_caption = wp_get_attachment_caption($image_id);
        if ($media_caption) {
            $caption_html = sprintf(
                '<figcaption class="wp-element-caption">%s</figcaption>',
                nl2br(wp_kses_post($media_caption))
            );
        }
    }
}
?>

<figure <?php echo get_block_wrapper_attributes($wrapper_attributes); ?>>
    <?php
    // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- $image_html is already properly escaped above.
    echo $image_html;
    // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- $caption_html is already properly escaped above.
    echo $caption_html;
    ?>
</figure>
