<?php
/**
 * Image Caption Block - Server-side render
 * 
 * @param array    $attributes Block attributes
 * @param string   $content    Block content
 * @param WP_Block $block      Block instance
 */

// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}

(function() use ($attributes, $block) {

    /* === ATTRIBUTE EXTRACTION === */
    $source = $attributes['source'] ?? 'caption';
    $content = $attributes['content'] ?? '';
    $metaKey = $attributes['metaKey'] ?? '';

    /* === GET IMAGE ID FROM PARENT CONTEXT === */
    $imageId = $block->context['imageId'] ?? 0;

    /* === DETERMINE CAPTION TEXT === */
    $captionText = '';

    if ($source === 'custom') {
        $captionText = $content;
    } elseif ($imageId) {
        // Fetch only the specific data we need
        switch ($source) {
            case 'caption':
                $captionText = wp_get_attachment_caption($imageId);
                break;
                
            case 'title':
                $captionText = get_the_title($imageId);
                break;
                
            case 'meta':
                if ($metaKey) {
                    $metadata = get_post_meta($imageId, '_wp_attachment_metadata', true);
                    $captionText = $metadata['image_meta'][$metaKey] ?? '';
                    
                    // Handle array values (like keywords)
                    if (is_array($captionText)) {
                        $captionText = implode(', ', $captionText);
                    }
                }
                break;
        }
    }

    // Early return if no caption text
    if (empty(trim($captionText))) {
        return '';
    }

    /* === RENDER === */
    ?>
    <figcaption <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is already escaped. ?>>
        <span><?php echo esc_html($captionText); ?></span>
    </figcaption>

<?php
})();