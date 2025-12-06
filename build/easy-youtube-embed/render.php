<?php
/**
 * Server-side render callback for Easy YouTube Embed block
 * 
 * Outputs GDPR-compliant video embed with:
 * - Locally cached YouTube thumbnail image (no external requests on frontend)
 * - Play button overlay
 * - Privacy notice with customizable text and link
 * - Data attributes for frontend JavaScript
 *
 * @package EasyEmbed
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

(function() use ($attributes, $block) {

    /**
     * Get or download YouTube thumbnail and cache it locally
     * This ensures GDPR compliance by not loading external resources on the frontend
     * 
     * @param string $video_id YouTube video ID
     * @return string|null Local URL to cached thumbnail or null on failure
     */
    $get_local_thumbnail = function( $video_id ) {
        if ( empty( $video_id ) ) {
            return null;
        }
        
        // Get WordPress upload directory
        $upload_dir = wp_upload_dir();
        $base_dir = $upload_dir['basedir'];
        $base_url = $upload_dir['baseurl'];
        
        // Create subdirectory for thumbnails
        $thumbnail_dir = $base_dir . '/easy-youtube-embed/thumbnails';
        $thumbnail_url_dir = $base_url . '/easy-youtube-embed/thumbnails';
        
        // File paths
        $filename = $video_id . '.jpg';
        $file_path = $thumbnail_dir . '/' . $filename;
        $file_url = $thumbnail_url_dir . '/' . $filename;
        
        // Check if thumbnail already exists
        if ( file_exists( $file_path ) ) {
            return $file_url;
        }
        
        // Create directory if it doesn't exist
        if ( ! file_exists( $thumbnail_dir ) ) {
            wp_mkdir_p( $thumbnail_dir );
        }
        
        // Try to download thumbnail from YouTube
        // Try maxresdefault first (1280x720), fall back to hqdefault (480x360)
        $thumbnail_urls = [
            'https://img.youtube.com/vi/' . $video_id . '/maxresdefault.jpg',
            'https://img.youtube.com/vi/' . $video_id . '/hqdefault.jpg',
        ];
        
        foreach ( $thumbnail_urls as $remote_url ) {
            $response = wp_remote_get( $remote_url, [
                'timeout' => 15,
                'sslverify' => true,
            ] );
            
            // Check if request was successful
            if ( is_wp_error( $response ) ) {
                continue;
            }
            
            $response_code = wp_remote_retrieve_response_code( $response );
            $image_data = wp_remote_retrieve_body( $response );
            
            // Verify we got a valid image (not the default YouTube "no thumbnail" image)
            if ( $response_code === 200 && ! empty( $image_data ) && strlen( $image_data ) > 1000 ) {
                // Save to local file system
                require_once ABSPATH . 'wp-admin/includes/file.php';
                
                // Use WP_Filesystem for better compatibility
                global $wp_filesystem;
                if ( empty( $wp_filesystem ) ) {
                    WP_Filesystem();
                }
                
                if ( $wp_filesystem ) {
                    $saved = $wp_filesystem->put_contents( $file_path, $image_data, FS_CHMOD_FILE );
                } else {
                    // Fallback to file_put_contents if WP_Filesystem fails
                    $saved = file_put_contents( $file_path, $image_data );
                }
                
                if ( $saved ) {
                    return $file_url;
                }
            }
        }
        
        // If download failed, return null (will use CSS background as fallback)
        return null;
    };

    // Get video ID directly from attributes
    $video_id = $attributes['videoId'] ?? '';

    if ( empty( $video_id ) ) {
        return '';
    }

    // Get block attributes with defaults
    $related = $attributes['related'] ?? false;
    $rel_param = $related ? '1' : '0';
    $start_time = isset( $attributes['startTime'] ) ? absint( $attributes['startTime'] ) : 0;
    $start_param = $start_time > 0 ? '&start=' . $start_time : '';

    // Generate unique IDs for this embed instance
    $wrapper_id = 'easy-youtube-embed-' . $video_id . '-' . uniqid();
    $player_id = 'easy-youtube-embed-player-' . $video_id . '-' . uniqid();

    // Get locally cached thumbnail (GDPR compliant - no external requests on frontend)
    $thumbnail_url = $get_local_thumbnail( $video_id );

    // Accessibility label
    $play_label = __( 'Play video', 'easy-architect' );

    // Get GDPR notice text (custom or translatable default)
    $notice_text = ! empty( $attributes['noticeText'] ) 
        ? $attributes['noticeText'] 
        : __( 'When clicked, this video is loaded from YouTube servers. See our privacy policy for details.', 'easy-architect' );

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
        'data-video-id' => esc_attr( $video_id ),
        'data-player-id' => esc_attr( $player_id ),
        'data-rel' => esc_attr( $rel_param ),
        'data-start-time' => esc_attr( $start_time ),
        'style' => 'aspect-ratio: 16 / 9;',
    ] );

    ?>
    <figure <?php
        // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is already escaped.
        echo $wrapper_attributes; ?>>
        <div class="easy-youtube-embed-inner">
            <?php if ( $thumbnail_url ) : ?>
                <img 
                    src="<?php echo esc_url( $thumbnail_url ); ?>" 
                    alt="<?php echo esc_attr( $play_label ); ?>"
                    loading="lazy"
                    width="1280"
                    height="720"
                />
            <?php endif; ?>
            <button 
                class="easy-youtube-embed-play-button"
                aria-label="<?php echo esc_attr( $play_label ); ?>"
                type="button"
            >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5v14l11-7z"/>
                </svg>
            </button>
            <div class="easy-youtube-embed-gdpr-notice">
                <?php echo wp_kses_post( $gdpr_notice ); ?>
            </div>
        </div>
    </figure>

<?php
})();
