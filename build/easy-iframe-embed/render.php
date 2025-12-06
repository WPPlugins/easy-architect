<?php
/**
 * Server-side render callback for Easy iFrame Embed block
 * 
 * Outputs GDPR-compliant iframe embed with:
 * - Thumbnail image (if provided via attribute or meta connection)
 * - Aspect ratio support for wrapper
 * - Object position support for thumbnail
 * - Load button overlay
 * - Privacy notice with customizable text and link
 * - Data attributes for frontend JavaScript
 *
 * @package EasyEmbed
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

(function() use ($attributes, $block) {

    // Get and validate embed URL
    $url = $attributes['url'] ?? '';

    if ( empty( $url ) ) {
        return '';
    }

    // Validate URL
    if ( ! filter_var( $url, FILTER_VALIDATE_URL ) ) {
        return '';
    }

    // Extract thumbnailId: first prio meta connection - second prio attribute
    $thumbnail_id = null;
    $thumbnailId_meta_key = $attributes['metadata']['bindings']['thumbnailId']['args']['key'] ?? null;

    if ( $thumbnailId_meta_key ) {
        $thumbnail_id = (int) get_post_meta( get_the_ID(), $thumbnailId_meta_key, true );
    }

    if ( ! $thumbnail_id ) {
        $thumbnail_id = $attributes['thumbnailId'] ?? 0;
    }

    // Get thumbnail data if we have an ID
    $thumbnail_url = '';
    $thumbnail_alt = '';
    $attachment_object_position = '';

    if ( $thumbnail_id ) {
        $thumbnail_url = wp_get_attachment_image_url( $thumbnail_id, 'large' );
        $thumbnail_alt = get_post_meta( $thumbnail_id, '_wp_attachment_image_alt', true );
        
        // Get object position from attachment meta (fallback)
        $attachment_object_position = get_post_meta( $thumbnail_id, 'eaar_object_position', true );
    }

    // Get object position with priority: instance attribute > attachment meta > default
    $object_position = '50% 50%'; // default
    if ( ! empty( $attributes['objectPosition'] ) && is_array( $attributes['objectPosition'] ) ) {
        // Instance object position (highest priority)
        $object_position = sprintf(
            '%s%% %s%%',
            floatval( $attributes['objectPosition']['x'] ) * 100,
            floatval( $attributes['objectPosition']['y'] ) * 100
        );
    } elseif ( ! empty( $attachment_object_position ) ) {
        // Attachment meta object position (fallback)
        $object_position = $attachment_object_position;
    }

    // Get aspect ratio: instance attribute > default 16/9
    $aspect_ratio = '16 / 9'; // default
    if ( ! empty( $attributes['aspectRatio'] ) && is_array( $attributes['aspectRatio'] ) ) {
        $aspect_ratio = sprintf(
            '%s / %s',
            intval( $attributes['aspectRatio']['w'] ),
            intval( $attributes['aspectRatio']['h'] )
        );
    }

    // Extract hostname for display
    $parsed_url = wp_parse_url( $url );
    $hostname = $parsed_url['host'] ?? __( 'External Content', 'easy-architect' );

    // Generate unique IDs for this embed instance
    $embed_hash = md5( $url );
    $wrapper_id = 'easy-iframe-embed-' . $embed_hash;
    $player_id = 'easy-iframe-player-' . $embed_hash;

    // Accessibility label
    $load_label = __( 'Load content', 'easy-architect' );

    // Get GDPR notice text (custom or translatable default)
    $notice_text = ! empty( $attributes['noticeText'] ) 
        ? $attributes['noticeText'] 
        : __( 'When clicked, this content is loaded from external servers. See our privacy policy for details.', 'easy-architect' );

    // Get privacy policy URL (custom or WordPress privacy policy page)
    $notice_url = ! empty( $attributes['noticeUrl'] ) 
        ? $attributes['noticeUrl'] 
        : get_privacy_policy_url();

    // Build GDPR notice HTML with optional link
    if ( $notice_url ) {
        $gdpr_notice = sprintf( 
            '%s <a href="%s" target="_blank" rel="noopener">%s</a>', 
            esc_html( $notice_text ),
            esc_url( $notice_url ),
            esc_html__( 'Privacy Policy', 'easy-architect' )
        );
    } else {
        $gdpr_notice = esc_html( $notice_text );
    }

    // Get block wrapper attributes (handles align, spacing, custom classes, colors)
    $wrapper_attributes = get_block_wrapper_attributes( [
        'id' => esc_attr( $wrapper_id ),
        'data-embed-url' => esc_attr( $url ),
        'data-player-id' => esc_attr( $player_id ),
        'style' => sprintf( 'aspect-ratio: %s;', esc_attr( $aspect_ratio ) ),
    ] );

    // Build inline style for object position
    $image_style = sprintf( 'object-position: %s;', esc_attr( $object_position ) );

    ?>
    <figure <?php
        // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is already escaped.
        echo $wrapper_attributes; ?>>
        <div class="easy-iframe-embed-inner">
            <?php if ( $thumbnail_url ) : ?>
                <img 
                    src="<?php echo esc_url( $thumbnail_url ); ?>" 
                    alt="<?php echo esc_attr( $thumbnail_alt ?: $load_label ); ?>"
                    loading="lazy"
                    class="easy-iframe-embed-thumbnail"
                    style="<?php echo esc_attr( $image_style ); ?>"
                />
            <?php endif; ?>
            
            <!-- Hostname badge - always shown -->
            <div class="easy-iframe-embed-hostname-badge"><?php echo esc_html( $hostname ); ?></div>
            
            <button 
                class="easy-iframe-load-button"
                aria-label="<?php echo esc_attr( $load_label ); ?>"
                type="button"
            >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-8-2h2v-2h-2v2zm0-3h2V8h-2v6z"/>
                </svg>
                <?php esc_html_e( 'Load Content', 'easy-architect' ); ?>
            </button>
            <div class="easy-iframe-embed-gdpr-notice">
                <?php echo wp_kses_post( $gdpr_notice ); ?>
            </div>
        </div>
    </figure>

<?php
})();
