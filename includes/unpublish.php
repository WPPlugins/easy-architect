<?php
/**
 * EAAR_Unpublish
 * Handles automatic unpublishing of posts based on datetime meta fields.
 *
 * @package Easy_Architect
 */

class EAAR_Unpublish {

    /**
     * Database handler instance.
     *
     * @since 1.2.3
     * @var EAAR_Database
     */
    private EAAR_Database $_eaardb;

    /**
     * Constructor: Sets up hooks for unpublish functionality.
     *
     * @since 1.2.3
     */
    public function __construct() {
        global $eaardb;
        $this->_eaardb = $eaardb;

        // Hook into meta updates to schedule unpublish events
        add_action('updated_post_meta', [$this, 'schedule_on_meta_update'], 10, 4);
        add_action('added_post_meta', [$this, 'schedule_on_meta_update'], 10, 4);
        
        // Register the unpublish action hook
        add_action('eaar_unpublish_post', [$this, 'unpublish_post'], 10, 2);
    }

    /**
     * Schedule unpublish event when datetime meta is saved.
     *
     * @since 1.2.3
     * @param int    $meta_id    ID of updated metadata entry.
     * @param int    $post_id    Post ID.
     * @param string $meta_key   Meta key.
     * @param mixed  $meta_value Meta value.
     * @return void
     */
    public function schedule_on_meta_update($meta_id, $post_id, $meta_key, $meta_value): void {
        // Skip WordPress internal meta keys (start with underscore)
        if (str_starts_with($meta_key, '_')) {
            return;
        }
        
        // Get the post type
        $post = get_post($post_id);
        if (!$post) {
            return;
        }
        
        // Check if this meta field has auto-unpublish enabled
        $meta_fields = $this->_eaardb->get_meta_with_unpublish_by_post_type($post->post_type);
        
        foreach ($meta_fields as $meta_field) {
            if ($meta_field->meta_key === $meta_key) {
                // Convert datetime string from site timezone to Unix timestamp (UTC)
                // The user enters time in their local/site timezone
                $datetime = DateTime::createFromFormat('Y-m-d\TH:i:s', $meta_value, wp_timezone());
                
                if ($datetime !== false) {
                    $unpublish_time = $datetime->getTimestamp();
                    $this->schedule_unpublish($post_id, $meta_key, $unpublish_time);
                }
                break;
            }
        }
    }

    /**
     * Schedule individual unpublish event for a post.
     *
     * @since 1.2.3
     * @param int    $post_id        The post ID.
     * @param string $meta_key       The meta key with the datetime.
     * @param int    $unpublish_time Unix timestamp when to unpublish.
     * @return void
     */
    private function schedule_unpublish($post_id, $meta_key, $unpublish_time): void {
        $hook = 'eaar_unpublish_post';
        
        // Clear any existing scheduled unpublish for this post and meta key
        wp_clear_scheduled_hook($hook, [$post_id, $meta_key]);
        
        // Only schedule if time is in the future
        if ($unpublish_time > time()) {
            wp_schedule_single_event($unpublish_time, $hook, [$post_id, $meta_key]);
        }
    }

    /**
     * Unpublish a post by changing its status to draft.
     *
     * @since 1.2.3
     * @param int    $post_id  The post ID to unpublish.
     * @param string $meta_key The meta key that triggered unpublish.
     * @return void
     */
    public function unpublish_post($post_id, $meta_key): void {
        $post = get_post($post_id);
        
        // Only unpublish if still published
        if (!$post || $post->post_status !== 'publish') {
            return;
        }
        
        // Verify the meta value is still in the past (in case it was changed)
        $meta_value = get_post_meta($post_id, $meta_key, true);
        if (!$meta_value) {
            return;
        }
        
        // Convert stored datetime string to timestamp
        $datetime = DateTime::createFromFormat('Y-m-d\TH:i:s', $meta_value, wp_timezone());
        if ($datetime === false || $datetime->getTimestamp() > time()) {
            return;
        }
        
        // Unpublish the post
        wp_update_post([
            'ID'          => $post_id,
            'post_status' => 'draft'
        ]);
        
        // Add a post meta to track when it was auto-unpublished
        update_post_meta($post_id, '_eaar_auto_unpublished', time());
        update_post_meta($post_id, '_eaar_auto_unpublished_by', $meta_key);
        
        // Log the action
        if (defined('WP_DEBUG') && WP_DEBUG) {
            error_log(sprintf(
                'EAAR: Auto-unpublished post ID %d based on meta field %s',
                $post_id,
                $meta_key
            ));
        }
    }


    /**
     * Schedule unpublish events for all existing posts with a specific meta field.
     * 
     * Called when auto-unpublish is enabled for a meta field that already has data.
     *
     * @since 1.2.3
     * @param string $meta_key       The meta key to schedule.
     * @param string $post_type_slug The post type slug.
     * @return void
     */
    public static function schedule_existing_posts($meta_key, $post_type_slug): void {
        $args = [
            'post_type'      => $post_type_slug,
            'post_status'    => 'publish',
            'posts_per_page' => -1,
            'meta_key'       => $meta_key,
            'meta_compare'   => 'EXISTS'
        ];
        
        $posts = get_posts($args);
        
        foreach ($posts as $post) {
            $meta_value = get_post_meta($post->ID, $meta_key, true);
            
            if ($meta_value) {
                // Convert datetime string to timestamp
                $datetime = DateTime::createFromFormat('Y-m-d\TH:i:s', $meta_value, wp_timezone());
                
                if ($datetime !== false) {
                    $unpublish_time = $datetime->getTimestamp();
                    self::schedule_unpublish_static($post->ID, $meta_key, $unpublish_time);
                }
            }
        }
    }

    /**
     * Clear all scheduled unpublish events for a specific meta field.
     * 
     * Called when auto-unpublish is disabled for a meta field.
     *
     * @since 1.2.3
     * @param string $meta_key       The meta key to clear schedules for.
     * @param string $post_type_slug The post type slug.
     * @return void
     */
    public static function clear_scheduled_posts($meta_key, $post_type_slug): void {
        $args = [
            'post_type'      => $post_type_slug,
            'posts_per_page' => -1,
            'meta_key'       => $meta_key,
            'meta_compare'   => 'EXISTS'
        ];
        
        $posts = get_posts($args);
        $hook = 'eaar_unpublish_post';
        
        foreach ($posts as $post) {
            wp_clear_scheduled_hook($hook, [$post->ID, $meta_key]);
        }
    }

    /**
     * Schedule individual unpublish event (static version for use by static methods).
     *
     * @since 1.2.3
     * @param int    $post_id        The post ID.
     * @param string $meta_key       The meta key with the datetime.
     * @param int    $unpublish_time Unix timestamp when to unpublish.
     * @return void
     */
    private static function schedule_unpublish_static($post_id, $meta_key, $unpublish_time): void {
        $hook = 'eaar_unpublish_post';
        
        // Clear any existing scheduled unpublish for this post and meta key
        wp_clear_scheduled_hook($hook, [$post_id, $meta_key]);
        
        // Only schedule if time is in the future
        if ($unpublish_time > time()) {
            wp_schedule_single_event($unpublish_time, $hook, [$post_id, $meta_key]);
        }
    }
}
