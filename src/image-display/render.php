<?php
/**
 * Image Display Block - Server-side render
 * 
 * @param array    $attributes Block attributes
 * @param string   $content    Block content
 * @param WP_Block $block      Block instance
 */

// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}

(function() use ($attributes, $block, $content) {

    /* === ATTRIBUTE EXTRACTION === */
    $aspectRatio = $attributes['aspectRatio'] ?? null;
    $objectPosition = $attributes['objectPosition'] ?? null;
    $linkData = $attributes['linkData'] ?? [];
    $lightboxOptions = $attributes['lightboxOptions'] ?? null;

    /* === GET IMAGE ID FROM PARENT CONTEXT === */
    $imageId = $block->context['imageId'] ?? 0; // Parent already resolved the connection!

    if (!$imageId) {
        return '<div>No image available.</div>';
    }

    /* === BUILD IMAGE ATTRIBUTES === */
    $size_slug = 'large'; // Use large size as default

    $object_position_image_meta = get_post_meta($imageId, 'eaar_object_position', true);
    $displayObjectPosition = $objectPosition
        ? ($objectPosition['x'] * 100) . '% ' . ($objectPosition['y'] * 100) . '%'
        : ($object_position_image_meta ?: '50% 50%');

    $image_attr = [
        'decoding' => 'async',
        'style' => 'width: 100%; height: 100%; display: block; object-fit: cover; object-position: ' . $displayObjectPosition . ';',
        'loading' => 'lazy'
    ];

    /* === GENERATE IMAGE HTML === */
    $image_html = wp_get_attachment_image($imageId, $size_slug, false, $image_attr);

    /* === LIGHTBOX CAPTION PROCESSING === */
    $lightbox_data = null;

    if ($lightboxOptions) {
        $caption_content = '';
        $source = $lightboxOptions['source'] ?? 'caption';
        
        // Resolve caption content based on source
        switch ($source) {
            case 'caption':
                $caption_obj = wp_get_attachment_caption($imageId);
                $caption_content = $caption_obj ? wp_strip_all_tags($caption_obj) : '';
                break;
                
            case 'title':
                $caption_content = get_the_title($imageId);
                break;
                
            case 'alt':
                $caption_content = get_post_meta($imageId, '_wp_attachment_image_alt', true);
                break;
                
            case 'custom':
                $caption_content = $lightboxOptions['customCaption'] ?? '';
                break;
                
            case 'none':
            default:
                $caption_content = '';
                break;
        }
        
        // Only include data if there's actual caption content
        if (!empty(trim($caption_content))) {
            $lightbox_data = [
                'caption' => trim($caption_content),
                'alignment' => $lightboxOptions['captionAlignment'] ?? 'bottom left'
            ];
        } else {
            // Still include alignment even without caption for consistency
            $lightbox_data = [
                'alignment' => $lightboxOptions['captionAlignment'] ?? 'bottom left'
            ];
        }
    }

    /* === BUILD BLOCK PROPS === */
    $style_array = [
        'position' => 'relative',
        'overflow' => 'hidden',
    ];

    if ($aspectRatio) {
        $style_array['aspect-ratio'] = $aspectRatio['w'] . ' / ' . $aspectRatio['h'];
    }

    $style_string = implode('; ', array_map(function($key, $value) {
        return $key . ': ' . $value;
    }, array_keys($style_array), $style_array)) . ';';

    // Build class and data attributes
    $block_class = $lightboxOptions ? 'eaar-lightbox-enabled' : '';
    $data_attrs = '';

    if ($lightbox_data) {
        $data_attrs = 'data-lightbox="' . esc_attr(json_encode($lightbox_data)) . '"';
    }

    $block_props = get_block_wrapper_attributes([
        'class' => $block_class,
        'style' => $style_string,
    ]) . ($data_attrs ? ' ' . $data_attrs : '');

    /* === BUILD LINK ATTRIBUTES === */
    $link_href = '';

    if (!empty($linkData['linkDestination'])) {
        switch ($linkData['linkDestination']) {
            case 'media':
                // Get the full-size image URL
                $link_href = wp_get_attachment_url($imageId);
                break;
                
            case 'custom':
                $link_href = $linkData['href'] ?? '';
                break;
                
            case 'none':
            default:
                $link_href = '';
                break;
        }
    } else {
        // Fallback to direct href if linkDestination not set
        $link_href = $linkData['href'] ?? '';
    }

    /* === BUILD LINK STYLE === */
    $link_style = 'display: block;';
    if ($aspectRatio) {
        $link_style .= ' aspect-ratio: ' . $aspectRatio['w'] . ' / ' . $aspectRatio['h'] . ';';
    }

    /* === RENDER === */
    $output = '<div ' . $block_props . '>';

    if (!empty($link_href)) {
        $link_attrs = [
            'href' => esc_url($link_href),
            'target' => !empty($linkData['linkTarget']) ? esc_attr($linkData['linkTarget']) : '',
            'rel' => !empty($linkData['rel']) ? esc_attr($linkData['rel']) : '',
            'class' => !empty($linkData['linkClass']) ? esc_attr($linkData['linkClass']) : '',
            'style' => $link_style,
        ];
        
        // Remove empty attributes
        $link_attrs = array_filter($link_attrs, function($value) {
            return !empty($value);
        });
        
        $link_attr_string = implode(' ', array_map(function($key, $value) {
            return $key . '="' . $value . '"';
        }, array_keys($link_attrs), $link_attrs));
        
        $output .= '<a ' . $link_attr_string . '>' . $image_html . '</a>';
    } else {
        $output .= $image_html;
    }

    // InnerBlocks
    $output .= $content;

    $output .= '</div>';
    echo $output; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Output contains pre-escaped content from wp_get_attachment_image(), get_block_wrapper_attributes(), and inner blocks.

})();