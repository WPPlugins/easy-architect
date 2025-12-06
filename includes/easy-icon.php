<?php

/**
 * Handles REST API endpoints and DB logic for Easy Architect Icon Ratings.
 */
class EAAR_Easy_Icon {

    /**
     * Easy Icon rating table name.
     * @var string
     */
    private $_easy_icon_table;

    /**
     * WordPress database instance.
     * @var wpdb
     */
    private wpdb $_wpdb;

    /**
     * Constructor: Sets up DB table name and REST API routes.
     */
    public function __construct() {
        global $wpdb;
        $this->_wpdb = $wpdb;
        $this->_easy_icon_table = $wpdb->prefix . 'easy_architect_easy_icon_rating';

        add_action('rest_api_init', [$this, 'rest_api_init']);
        $this->create_database_tables();
    }

    /**
     * Create the ratings table if it doesn't exist.
     */
    private function create_database_tables(): void {
        $charset_collate = $this->_wpdb->get_charset_collate();

        $sql = "CREATE TABLE $this->_easy_icon_table (
            `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            `post_id` bigint(20) unsigned NOT NULL,
            `instance_id` bigint(20) unsigned NOT NULL,
            `rating` float NOT NULL,
            `count` int(10) unsigned NOT NULL DEFAULT 1,
            `ip_hash` char(32) NOT NULL,
            `user_agent` varchar(255) DEFAULT NULL,
            `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            KEY `post_instance` (`post_id`, `instance_id`),
            KEY `ip_hash` (`ip_hash`),
            KEY `created_at` (`created_at`)
        ) $charset_collate;";

        require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
        dbDelta($sql);
    }

    /**
     * Get the average rating and total count for a given post_id and instance_id.
     *
     * @param int $post_id
     * @param int $instance_id
     * @return array ['average' => float, 'count' => int]
     */
    public static function get_rating($post_id, $instance_id) {
        global $wpdb;
        $table = $wpdb->prefix . 'easy_architect_easy_icon_rating';
        $post_id = intval($post_id);
        $instance_id = intval($instance_id);

        $sql = $wpdb->prepare(
            "SELECT SUM(rating * count) AS total, SUM(count) AS total_count
            FROM $table
            WHERE post_id = %d AND instance_id = %d",
            $post_id, $instance_id
        );
        $row = $wpdb->get_row($sql);

        $average = ($row->total_count > 0) ? ($row->total / $row->total_count) : 0;
        return [
            'average' => round($average, 3),
            'count'   => intval($row->total_count)
        ];
    }

    /**
     * Delete all ratings for a given post_id and instance_id.
     *
     * @param int $post_id
     * @param int $instance_id
     * @return int Number of rows deleted
     */
    private function delete_ratings($post_id, $instance_id) {
        $table = $this->_easy_icon_table;
        $post_id = intval($post_id);
        $instance_id = intval($instance_id);

        return $this->_wpdb->delete($table, [
            'post_id'     => $post_id,
            'instance_id' => $instance_id,
        ]);
    }

    /**
     * Consolidate ratings older than $days into a single row per post_id/instance_id.
     *
     * @param int $days
     * @param int|null $post_id Optional. If set, only consolidate for this post.
     * @param int|null $instance_id Optional. If set, only consolidate for this instance.
     * @return int Number of consolidated groups (not rows affected)
     */
    private function consolidate_data_older_than_days($days, $post_id = null, $instance_id = null) {
        $table = $this->_easy_icon_table;
        $date_limit = gmdate('Y-m-d H:i:s', current_time('timestamp') - ( $days * DAY_IN_SECONDS ));

        $where = "created_at < %s";
        $params = [$date_limit];

        if ($post_id !== null) {
            $where .= " AND post_id = %d";
            $params[] = intval($post_id);
        }
        if ($instance_id !== null) {
            $where .= " AND instance_id = %d";
            $params[] = intval($instance_id);
        }

        // Group by post_id and instance_id only
        $sql = $this->_wpdb->prepare(
            "SELECT post_id, instance_id, AVG(rating) AS avg_rating, SUM(count) AS total_count, MAX(user_agent) AS user_agent
            FROM $table
            WHERE $where
            GROUP BY post_id, instance_id",
            ...$params
        );
        $groups = $this->_wpdb->get_results($sql);

        $consolidated = 0;
        foreach ($groups as $group) {
            // Delete old rows for this group
            $del_sql = "DELETE FROM $table WHERE post_id = %d AND instance_id = %d AND created_at < %s";
            $this->_wpdb->query($this->_wpdb->prepare($del_sql, $group->post_id, $group->instance_id, $date_limit));

            // Insert consolidated row with ip_hash = 'consolidated'
            $this->_wpdb->insert($table, [
                'post_id'     => $group->post_id,
                'instance_id' => $group->instance_id,
                'rating'      => $group->avg_rating,
                'count'       => $group->total_count,
                'ip_hash'     => 'consolidated',
                'user_agent'  => $group->user_agent,
                'created_at'  => current_time('mysql'),
            ]);
            $consolidated++;
        }

        return $consolidated;
    }

    /**
     * Update a rating row by ID.
     *
     * @param int $id
     * @param array $data
     * @return int|false Rows updated or false on failure
     */
    private function update_rating($id, $data) {
        $table = $this->_easy_icon_table;
        return $this->_wpdb->update($table, $data, ['id' => intval($id)]);
    }

    /**
     * Insert a new rating row for a block instance.
     *
     * @param int $post_id
     * @param int $instance_id
     * @param float $rating
     * @return int|false Inserted row ID on success, false on failure
     */
    private function insert_rating($post_id, $instance_id, $rating) {
        $table = $this->_easy_icon_table;
        $remote_addr = isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : '';
        $ip_hash = md5($remote_addr);
        $user_agent = isset($_SERVER['HTTP_USER_AGENT']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_USER_AGENT'])) : '';
        $created_at = current_time('mysql');

        // Check for reservation row
        $reservation_id = $this->_wpdb->get_var(
            $this->_wpdb->prepare(
                "SELECT id FROM $table WHERE instance_id = %d AND ip_hash = %s AND count = 0",
                intval($instance_id), 'reserved'
            )
        );

        if ($reservation_id) {
            // Update the reservation row with real data
            $data = [
                'post_id'     => intval($post_id),
                'rating'      => floatval($rating),
                'count'       => 1,
                'ip_hash'     => $ip_hash,
                'user_agent'  => $user_agent,
                'created_at'  => $created_at,
            ];
            $this->update_rating($reservation_id, $data);
            return $reservation_id;
        } else {
            // Insert as new
            $result = $this->_wpdb->insert($table, [
                'post_id'     => intval($post_id),
                'instance_id' => intval($instance_id),
                'rating'      => floatval($rating),
                'count'       => 1,
                'ip_hash'     => $ip_hash,
                'user_agent'  => $user_agent,
                'created_at'  => $created_at,
            ]);
            if ($result) {
                return $this->_wpdb->insert_id;
            }
            return false;
        }
    }

    /**
     * Check if a rating from this IP for this post/instance is valid (not a duplicate within 1 day).
     *
     * @param int $post_id
     * @param int $instance_id
     * @param string $ip_hash
     * @return bool
     */
    private function is_rating_valid($post_id, $instance_id, $ip_hash) {
        $table = $this->_easy_icon_table;
        $recent = $this->_wpdb->get_var(
            $this->_wpdb->prepare(
                "SELECT COUNT(*) FROM $table
                WHERE post_id = %d AND instance_id = %d AND ip_hash = %s AND created_at > DATE_SUB(NOW(), INTERVAL 1 DAY)",
                $post_id, $instance_id, $ip_hash
            )
        );
        return ($recent == 0);
    }

    /**
     * Get the next free instance_id (globally unique).
     *
     * @return int Next available instance_id (starting from 1)
     */
    private function get_next_free_instance_id() {
        $table = $this->_easy_icon_table;
        $sql = "SELECT MAX(instance_id) AS max_instance_id FROM $table";
        $max = $this->_wpdb->get_var($sql);
        return $max ? (intval($max) + 1) : 1;
    }

    /**
     * Reserve the instance_id (no post_id set on reservation)
     *
     * @param int $instance_id
     * @return void
     */
    private function reserve_instance_id($instance_id) {
        $table = $this->_easy_icon_table;
        $this->_wpdb->insert($table, [
            'post_id'     => 0, // Not set yet
            'instance_id' => intval($instance_id),
            'rating'      => 0,
            'count'       => 0,
            'ip_hash'     => 'reserved',
            'user_agent'  => '',
            'created_at'  => current_time('mysql'),
        ]);
    }

    /**
     * Registers custom REST API routes for rating functionality.
     *
     * @param WP_REST_Server $wp_rest_server
     */
    public function rest_api_init($wp_rest_server): void {
        // Public: Submit a rating (anyone can vote)
        register_rest_route('eaar/v1', '/rate', [
            'methods'  => WP_REST_Server::CREATABLE, // POST
            'callback' => [$this, 'handle_rate'],
            'permission_callback' => '__return_true',
        ]);

        // Editor/Admin: Get current rating and count (editors/admins only)
        register_rest_route('eaar/v1', '/get-rating', [
            'methods'  => WP_REST_Server::READABLE, // GET
            'callback' => [$this, 'handle_get_rating'],
            'permission_callback' => function ( WP_REST_Request $request ) {
                return current_user_can( 'edit_posts' );
            }
        ]);

        // Admin: Reset rating (admins only)
        register_rest_route('eaar/v1', '/delete-ratings', [
            'methods'  => WP_REST_Server::CREATABLE, // POST
            'callback' => [$this, 'handle_delete_ratings'],
            'permission_callback' => function ( WP_REST_Request $request ) {
                return current_user_can( 'manage_options' );
            }
        ]);

        // Editor/Admin: Get next free instance_id (for block editor)
        register_rest_route('eaar/v1', '/next-instance-id', [
            'methods'  => WP_REST_Server::READABLE, // GET
            'callback' => [$this, 'handle_get_next_instance_id'],
            'permission_callback' => function ( WP_REST_Request $request ) {
                return current_user_can( 'edit_posts' );
            }
        ]);
    }

    /**
     * Handles POST /rate
     * Stores a new rating for a block instance, calculates the new average,
     * and (optionally) prevents repeat voting from the same IP.
     *
     * @param WP_REST_Request $request
     * @return WP_REST_Response
     */
    public function handle_rate($request) {
        $post_id     = intval($request['post_id']);
        $instance_id = intval($request['instance_id']);
        $new_rating  = floatval($request['rating']);
        $remote_addr = isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : '';
        $ip_hash     = md5($remote_addr);

        // Prevent repeat voting from same IP (within a time window, e.g., 1 day)
        if (!$this->is_rating_valid($post_id, $instance_id, $ip_hash)) {
            return rest_ensure_response([
                'success' => false,
                'message' => esc_html__('Already voted!', 'easy-architect')
            ]);
        }

        // Insert the new rating
        $this->insert_rating($post_id, $instance_id, $new_rating);

        // Get updated stats
        $stats = self::get_rating($post_id, $instance_id);

        return rest_ensure_response([
            'success' => true,
            'rating'  => $stats['average'],
            'count'   => $stats['count'],
        ]);
    }

    /**
     * Handles GET /get-rating
     * Returns the current rating and count for a block instance.
     *
     * @param WP_REST_Request $request
     * @return WP_REST_Response
     */
    public function handle_get_rating($request) {
        $post_id = intval($request['post_id']);
        $instance_id = intval($request['instance_id']);
        $stats = self::get_rating($post_id, $instance_id);

        return rest_ensure_response([
            'success' => true,
            'rating'  => $stats['average'],
            'count'   => $stats['count'],
        ]);
    }

    /**
     * Handles POST /delete-ratings
     * Delete all ratings for a given post_id and instance_id (admin only).
     *
     * @param WP_REST_Request $request
     * @return WP_REST_Response
     */
    public function handle_delete_rating($request) {
        $post_id = intval($request['post_id']);
        $instance_id = intval($request['instance_id']);
        $deleted = $this->delete_ratings($post_id, $instance_id);

        return rest_ensure_response([
            'success' => true,
            'message' => 'Ratings deleted.',
            'deleted' => $deleted,
        ]);
    }

    /**
     * Handles GET /next-instance-id
     * Returns and reserves the next available instance_id for use in the block editor.
     *
     * @param WP_REST_Request $request
     * @return WP_REST_Response
     */
    public function handle_get_next_instance_id($request) {
        $instance_id = isset($request['instanceId']) ? intval($request['instanceId']) : null;
        $table = $this->_easy_icon_table;

        if ($instance_id) {
            // Check if this instanceId is still only a reservation
            $is_reserved = $this->_wpdb->get_var(
                $this->_wpdb->prepare(
                    "SELECT COUNT(*) FROM $table WHERE instance_id = %d AND ip_hash = %s AND count = 0",
                    $instance_id, 'reserved'
                )
            );
            if ($is_reserved) {
                return rest_ensure_response([
                    'success' => true,
                    'next_instance_id' => $instance_id,
                ]);
            }
        }

        // Otherwise, reserve a new instanceId
        $next_id = $this->get_next_free_instance_id();
        $this->reserve_instance_id($next_id);
        return rest_ensure_response([
            'success' => true,
            'next_instance_id' => $next_id,
        ]);
    }
}
