<?php
/**
 * EAAR Database Class
 *
 * Handles all database operations for the Easy Architect plugin.
 * Manages custom post types and meta fields in dedicated database tables.
 * This class provides all database functionality for the Easy Architect plugin,
 * including creating tables, managing post types, and handling meta fields.
 *
 * @package Easy_Architect
 * @since   1.0.0
 */
class EAAR_Database {

    /**
     * Meta table name.
     *
     * @since 1.0.0
     * @var string
     */
    private $_meta_table;

    /**
     * Post type table name.
     *
     * @since 1.0.0
     * @var string
     */
    private $_post_type_table;

    /**
     * WordPress database instance.
     *
     * @since 1.0.0
     * @var wpdb
     */
    private wpdb $_wpdb;

    /**
     * Constructor.
     *
     * Sets up table names using WordPress prefix.
     *
     * @since 1.0.0
     */
    function __construct() {
        global $wpdb;
        $this->_wpdb = $wpdb;
        $this->_meta_table = $wpdb->prefix . 'easy_architect_meta';
        $this->_post_type_table = $wpdb->prefix . 'easy_architect_post_type';
        //TODO
        //$this->_taxonomy_table = $wpdb->prefix . 'easy_architect_taxonomy';
    }

    /**
     * Log database errors to WordPress debug log.
     * 
     * Only logs when WP_DEBUG_LOG is enabled to avoid phpcs warnings
     * about error_log in production.
     *
     * @since 1.2.0
     * @access private
     * 
     * @param string $message The error message to log.
     * @return void
     */
    private function log_error( $message ): void {
        if ( defined( 'WP_DEBUG_LOG' ) && WP_DEBUG_LOG ) {
            // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- Logging is intentional for debugging database issues
            error_log( 'EAAR: ' . $message );
        }
    }

    /**
     * Create all necessary database tables.
     *
     * Uses dbDelta for safe table creation and updates.
     * Creates tables for meta fields and post types with proper charset collation.
     *
     * @since 1.0.0
     * @return void
     */
    function create_database_tables(): void {
        $charset_collate = $this->_wpdb->get_charset_collate();

        // Define table schemas
        $sql = [
            // Meta fields table
            "CREATE TABLE $this->_meta_table (
                `meta_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
                `meta_key` varchar(64) NOT NULL,
                `post_type_slug` varchar(20) NOT NULL,
                `label` varchar(36) NOT NULL,
                `description` text DEFAULT NULL,
                `type` varchar(20) NOT NULL DEFAULT 'text',
                `position` int(10) unsigned NOT NULL,
                `use_as_unpublish` tinyint(1) unsigned NOT NULL DEFAULT 0,
                PRIMARY KEY (`meta_id`)
            ) $charset_collate;",
            
            // Post types table
            "CREATE TABLE $this->_post_type_table (
                `post_type_id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
                `post_type_slug` varchar(20) NOT NULL,
                `name` varchar(20) NOT NULL,
                `singular_name` varchar(20) NOT NULL,
                `description` text DEFAULT NULL,
                `menu_position` int(10) unsigned DEFAULT 5,
                `menu_icon` text DEFAULT NULL,
                `public` tinyint(1) unsigned NOT NULL DEFAULT 1,
                `hierarchical` tinyint(1) unsigned NOT NULL DEFAULT 0,
                `exclude_from_search` tinyint(1) unsigned NOT NULL DEFAULT 0,
                `publicly_queryable` tinyint(1) unsigned NOT NULL DEFAULT 1,
                `show_ui` tinyint(1) unsigned NOT NULL DEFAULT 1,
                `show_in_menu` tinyint(1) unsigned NOT NULL DEFAULT 1,
                `show_in_nav_menus` tinyint(1) unsigned NOT NULL DEFAULT 1,
                `show_in_admin_bar` tinyint(1) unsigned NOT NULL DEFAULT 1,
                `show_in_rest` tinyint(1) unsigned NOT NULL DEFAULT 1,
                `has_archive` tinyint(1) unsigned NOT NULL DEFAULT 0,
                `rewrite_slug` varchar(200) DEFAULT NULL,
                `query_var` tinyint(1) unsigned NOT NULL DEFAULT 1,
                `can_export` tinyint(1) unsigned NOT NULL DEFAULT 1,
                `delete_with_user` tinyint(1) unsigned NOT NULL DEFAULT 0,
                `supports` text DEFAULT NULL,
                `taxonomies` text DEFAULT NULL,
                `capabilities` text DEFAULT NULL,
                `flush_rewrite_rules` tinyint(1) unsigned NOT NULL DEFAULT 1,
                PRIMARY KEY (`post_type_id`)
            ) $charset_collate;"
        ];

        // Use dbDelta for safe table creation
        require_once( ABSPATH . 'wp-admin/includes/upgrade.php' );
        dbDelta( $sql );
    }

    /**
     * Drop all plugin tables.
     *
     * Removes both meta and post type tables. Used during plugin uninstall.
     *
     * @since 1.0.0
     * @return void
     */
    function drop_database_tables(): void {
        $result = $this->_wpdb->query(
            $this->_wpdb->prepare(
                "DROP TABLE IF EXISTS %i, %i",
                $this->_meta_table,
                $this->_post_type_table
            )
        );
        
        if ( $result === false ) {
            $this->log_error( 'EAAR: Failed to drop database tables: ' . $this->_wpdb->last_error );
        }
    }

    /* ===================================================================
     * META FIELD METHODS
     * =================================================================== */

    /**
     * Insert a meta field into the database.
     *
     * Validates that the meta field doesn't already exist for the post type
     * before inserting. Returns the new meta_id on success.
     *
     * @since 1.0.0
     *
     * @param string      $meta_key        The meta key name.
     * @param string      $post_type_slug  Post type slug this meta belongs to. Default 'post'.
     * @param string      $label           Human-readable label for the meta field.
     * @param string|null $description     Optional description for the meta field.
     * @param string      $type            Possible types: 'text', 'image' TODO: ... more to follow
     * @return false|int                   False on failure, meta_id on success.
     */
    function insert_meta( $meta_key, $post_type_slug = 'post', $label = '', $description = null, $type = 'text' ): false|int {
        // Validate meta field doesn't already exist
        if ( ! $this->is_meta_valid( $meta_key, $post_type_slug ) ) {
            return false;
        }

        // Get the current max position
        $max_position = $this->_wpdb->get_var(
            $this->_wpdb->prepare(
                "SELECT MAX(position) FROM $this->_meta_table WHERE post_type_slug = %s",
                $post_type_slug
            )
        );
        $next_position = $max_position ? $max_position + 1 : 1;

        // Insert meta field data
        $result = $this->_wpdb->insert(
            $this->_meta_table,
            array(
                // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- meta_key is the primary field for our custom meta table, not wp_postmeta
                'meta_key'        => $meta_key,
                'post_type_slug'  => $post_type_slug,
                'label'           => $label,
                'description'     => $description,
                'type'            => $type,
                'position'        => $next_position
            )
        );

        if ( $result === false ) {
            $this->log_error( 'EAAR: Failed to insert meta field: ' . $this->_wpdb->last_error );
            return false;
        }

        return intval( $this->_wpdb->insert_id );
    }

    /**
     * Check if meta field is valid for insertion.
     *
     * Validates that a meta field with the same key doesn't already exist
     * for the specified post type.
     *
     * @since 1.0.0
     * @access private
     *
     * @param string $meta_key        The meta key to validate.
     * @param string $post_type_slug  The post type slug to check against.
     * @return bool                   True if valid (doesn't exist), false otherwise.
     */
    private function is_meta_valid( $meta_key = '', $post_type_slug = '' ): bool {
        $result = $this->_wpdb->get_results(
            $this->_wpdb->prepare(
                "SELECT meta_id FROM %i WHERE meta_key = %s AND post_type_slug = %s",
                $this->_meta_table,
                $meta_key,
                $post_type_slug
            ),
            ARRAY_A
        );
        
        if ( $result === null ) {
            $this->log_error( 'EAAR: Database error in is_meta_valid: ' . $this->_wpdb->last_error );
            return false;
        }
        
        return count( $result ) === 0;
    }

    /**
     * Get all meta fields from the database.
     *
     * @since 1.0.0
     *
     * @return array|null Array of meta field objects, null on error.
     */
    function get_meta(): array|null {
        $result = $this->_wpdb->get_results(
            $this->_wpdb->prepare(
                "SELECT * FROM %i ORDER BY post_type_slug ASC, position ASC",
                $this->_meta_table
            ),
            OBJECT
        );
        
        if ( $result === null && ! empty( $this->_wpdb->last_error ) ) {
            $this->log_error( 'EAAR: Failed to get meta fields: ' . $this->_wpdb->last_error );
        }
        
        return $result;
    }

    /**
     * Get meta fields filtered by post type.
     *
     * @since 1.0.0
     *
     * @param string $post_type_slug Post type to filter by. Default 'post'.
     * @return array Array of meta field objects for the post type.
     */
    public function get_meta_by_post_type_slug( $post_type_slug = 'post' ): array {
        $result = $this->_wpdb->get_results(
            $this->_wpdb->prepare(
                "SELECT * FROM %i WHERE post_type_slug = %s
                ORDER BY position ASC",
                $this->_meta_table,
                $post_type_slug
            ),
            OBJECT
        );
        
        if ( $result === null ) {
            $this->log_error( 'EAAR: Failed to get meta fields by post type: ' . $this->_wpdb->last_error );
            return array();
        }
        
        return $result;
    }

    /**
     * Get a single meta field by ID.
     *
     * @since 1.0.0
     *
     * @param int $meta_id The meta field ID.
     * @return object|null Meta field object or null if not found/error.
     */
    public function get_meta_by_id( $meta_id ): ?object {
        $result = $this->_wpdb->get_row(
            $this->_wpdb->prepare(
                "SELECT * FROM %i WHERE meta_id = %d",
                $this->_meta_table,
                $meta_id
            ),
            OBJECT
        );
        
        if ( $result === null && ! empty( $this->_wpdb->last_error ) ) {
            $this->log_error( 'EAAR: Failed to get meta field by ID: ' . $this->_wpdb->last_error );
        }
        
        return $result;
    }

    /**
     * Get meta fields for admin settings page with usage counts.
     *
     * Includes a count of how many posts actually use each meta field.
     * Supports pagination, ordering, and search functionality.
     *
     * @since 1.0.0
     *
     * @param string $post_type_slug Post type to filter by. Default 'post'.
     * @param int    $per_page       Number of results per page. Default 20.
     * @param int    $offset         Offset for pagination. Default 0.
     * @param string $search         Search term for label/description. Default ''.
     * @return array                 Array of meta field data with usage counts.
     */
    public function get_meta_for_settings( $post_type_slug = 'post', $per_page = 20, $offset = 0, $search = '' ): array {
        
        // Build query based on whether search is provided
        if ( trim( $search ) === "" ) {
            $result = $this->_wpdb->get_results(
                $this->_wpdb->prepare(
                    "SELECT a.*, SUM(IF(b.meta_value IS NULL OR TRIM(b.meta_value) = '', 0, 1)) as count
                    FROM %i a LEFT JOIN %i b ON a.meta_key = b.meta_key
                    WHERE post_type_slug = %s
                    GROUP BY meta_key
                    ORDER BY position ASC
                    LIMIT %d OFFSET %d",
                    $this->_meta_table,
                    $this->_wpdb->prefix . 'postmeta',
                    $post_type_slug,
                    $per_page,
                    $offset
                ),
                ARRAY_A
            );
        } else {
            $like = '%' . $this->_wpdb->esc_like( $search ) . '%';
            $result = $this->_wpdb->get_results(
                $this->_wpdb->prepare(
                    "SELECT a.*, SUM(IF(b.meta_value IS NULL OR TRIM(b.meta_value) = '', 0, 1)) as count
                    FROM %i a LEFT JOIN %i b ON a.meta_key = b.meta_key
                    WHERE post_type_slug = %s AND (`label` LIKE %s OR `description` LIKE %s)
                    GROUP BY meta_key
                    ORDER BY position ASC
                    LIMIT %d OFFSET %d",
                    $this->_meta_table,
                    $this->_wpdb->prefix . 'postmeta',
                    $post_type_slug,
                    $like, $like,
                    $per_page,
                    $offset
                ),
                ARRAY_A
            );
        }

        if ( $result === null ) {
            $this->log_error( 'EAAR: Failed to get meta for settings: ' . $this->_wpdb->last_error );
            return array();
        }

        return $result;
    }

    /**
     * Get total count of meta items for pagination.
     *
     * @since 1.0.0
     *
     * @param string $post_type_slug Post type to count for. Default 'post'.
     * @param string $search         Search term to filter by. Default ''.
     * @return int                   Total number of meta fields.
     */
    public function get_meta_total_items( $post_type_slug = 'post', $search = '' ): int {
        if ( trim( $search ) === "" ) {
            $result = $this->_wpdb->get_var(
                $this->_wpdb->prepare(
                    "SELECT COUNT(*) FROM %i WHERE post_type_slug = %s",
                    $this->_meta_table,
                    $post_type_slug
                )
            );
        } else {
            $like = '%' . $this->_wpdb->esc_like( $search ) . '%';
            $result = $this->_wpdb->get_var(
                $this->_wpdb->prepare(
                    "SELECT COUNT(*) FROM %i 
                    WHERE post_type_slug = %s AND (`label` LIKE %s OR `description` LIKE %s)",
                    $this->_meta_table,
                    $post_type_slug,
                    $like, $like
                )
            );
        }
        
        if ( $result === null ) {
            $this->log_error( 'EAAR: Failed to get meta total items count: ' . $this->_wpdb->last_error );
            return 0;
        }
        
        return intval( $result );
    }

    /**
     * Get unpublish-enabled meta fields for a specific post type.
     * 
     * @since 1.2.3
     * @param string $post_type_slug The post type slug.
     * @return array Array of meta field objects.
     */
    public function get_meta_with_unpublish_by_post_type($post_type_slug): array {
        $result = $this->_wpdb->get_results(
            $this->_wpdb->prepare(
                "SELECT * FROM %i WHERE post_type_slug = %s AND type = %s AND use_as_unpublish = %d",
                $this->_meta_table,
                $post_type_slug,
                'datetime',
                1
            )
        );
        
        return $result ?? [];
    }

    /**
     * Updates the position of meta.
     * 
     * @since 1.0.0
     *
     * @param int   $meta_id      The meta ID to update.
     * @param int   $position     The new position.
     * @return int|false          The number of rows updated, or false on error.
     */
    public function update_meta_position($meta_id, $position) :int|false {
        return $this->_wpdb->update(
            $this->_meta_table,
            ['position' => intval($position)],
            ['meta_id' => intval($meta_id)],
            ['%d'],
            ['%d']
        );
    }

    /**
     * Updates the use_as_unpublish setting for a meta field.
     * 
     * @since 1.2.3
     *
     * @param int  $meta_id The meta ID to update.
     * @param bool $value   The new value (true/false or 1/0).
     * @return int|false    The number of rows updated, or false on error.
     */
    public function update_meta_unpublish($meta_id, $value = false) :int|false {
        return $this->_wpdb->update(
            $this->_meta_table,
            ['use_as_unpublish' => intval($value)],
            ['meta_id' => intval($meta_id)],
            ['%d'],
            ['%d']
        );
    }

    /**
     * Delete a meta field from the database.
     *
     * By default, preserves user data in wp_postmeta for safety.
     * Optionally can delete all associated user data.
     *
     * @since 1.0.0
     *
     * @param int  $meta_id          The meta field ID to delete.
     * @param bool $delete_user_data Whether to also delete user content. Default false.
     * @return bool                  True on success, false on failure.
     */
    function delete_meta( $meta_id, $delete_user_data = false ): bool {
        // Get the meta_key before deletion for user data cleanup
        $meta_key = $this->_wpdb->get_var(
            $this->_wpdb->prepare(
                "SELECT `meta_key` FROM %i WHERE `meta_id` = %d",
                $this->_meta_table,
                $meta_id
            )
        );

        if ( is_null( $meta_key ) ) {
            if ( ! empty( $this->_wpdb->last_error ) ) {
                $this->log_error( 'EAAR: Database error getting meta_key for deletion: ' . $this->_wpdb->last_error );
            }
            return false;
        }

        // Delete the meta field definition
        $result = $this->_wpdb->delete(
            $this->_meta_table,
            array( 'meta_id' => $meta_id ),
            array( '%d' )
        );

        if ( $result === false ) {
            $this->log_error( 'EAAR: Failed to delete meta field ID ' . $meta_id . ': ' . $this->_wpdb->last_error );
            return false;
        }

        // Handle user data deletion if requested
        if ( $delete_user_data ) {
            $user_data_result = $this->_wpdb->delete(
                $this->_wpdb->prefix . 'postmeta',  
                array( 'meta_key' => $meta_key ), // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- Deletion by meta_key is necessary when removing meta field definition
                array( '%s' )
            );
            
            if ( $user_data_result === false ) {
                $this->log_error( 'EAAR: Failed to delete user data for meta_key ' . $meta_key . ': ' . $this->_wpdb->last_error );
                // Don't return false since the main meta field was deleted successfully
            }
            
            $this->log_error( "EAAR: Deleted meta field '$meta_key' and all user data" );
        } else {
            $this->log_error( "EAAR: Deleted meta field '$meta_key' but preserved user data" );
        }

        return true;
    }

    /* ===================================================================
     * POST TYPE METHODS
     * =================================================================== */

    /**
     * Insert a new post type into the database.
     *
     * Creates a new custom post type with all WordPress post type arguments.
     * Validates that the post type slug doesn't already exist.
     *
     * @since 1.0.0
     *
     * @param string     $post_type_slug      The post type slug (must be unique).
     * @param string     $name                Plural name for the post type.
     * @param string     $singular_name       Singular name for the post type.
     * @param string     $description         Optional description.
     * @param string     $menu_icon           Menu icon (dashicon, URL, or data URI).
     * @param int        $menu_position       Menu position. Default 5.
     * @param bool       $public              Whether the post type is public. Default true.
     * @param bool       $hierarchical        Whether the post type is hierarchical. Default false.
     * @param bool       $exclude_from_search Exclude from search results. Default false.
     * @param bool       $publicly_queryable  Whether queries can be performed. Default true.
     * @param bool       $show_ui             Whether to show in admin UI. Default true.
     * @param bool       $show_in_menu        Whether to show in admin menu. Default true.
     * @param bool       $show_in_nav_menus   Whether to show in nav menus. Default true.
     * @param bool       $show_in_admin_bar   Whether to show in admin bar. Default true.
     * @param bool       $show_in_rest        Whether to show in REST API. Default true.
     * @param bool       $has_archive         Whether the post type has archive. Default true.
     * @param string     $rewrite_slug        Custom rewrite slug.
     * @param bool       $query_var           Whether to use query var. Default true.
     * @param bool       $can_export          Whether posts can be exported. Default true.
     * @param bool       $delete_with_user    Delete posts when user is deleted. Default false.
     * @param array      $supports            Post type supports. Default common features.
     * @param array      $taxonomies          Associated taxonomies. Default empty.
     * @param array      $capabilities        Custom capabilities. Default empty.
     * @param bool       $flush_rewrite_rules Whether to flush rewrite rules. Default true.
     * @return false|int                      False on failure, post_type_id on success.
     */
    function insert_post_type(
        $post_type_slug,
        $name,
        $singular_name,
        $description = null,
        $menu_icon = null,
        $menu_position = 5,
        $public = true,
        $hierarchical = false,
        $exclude_from_search = false,
        $publicly_queryable = true,
        $show_ui = true,
        $show_in_menu = true,
        $show_in_nav_menus = true,
        $show_in_admin_bar = true,
        $show_in_rest = true,
        $has_archive = true,
        $rewrite_slug = null,
        $query_var = true,
        $can_export = true,
        $delete_with_user = false,
        $supports = array( 'title', 'editor', 'author', 'thumbnail', 'excerpt', 'trackbacks', 'custom-fields', 'comments', 'revisions', 'post-formats' ),
        $taxonomies = array(),
        $capabilities = array(),
        $flush_rewrite_rules = true
    ): false|int {
        // Validate post type doesn't already exist
        if ( ! $this->is_post_type_valid( $post_type_slug ) ) {
            return false;
        }

        $result = $this->_wpdb->insert(
            $this->_post_type_table,
            array(
                'post_type_slug'        => $post_type_slug,
                'name'                  => $name,
                'singular_name'         => $singular_name,
                'description'           => $description,
                'menu_position'         => $menu_position,
                'menu_icon'             => $menu_icon,
                'public'                => (int) $public,
                'hierarchical'          => (int) $hierarchical,
                'exclude_from_search'   => (int) $exclude_from_search,
                'publicly_queryable'    => (int) $publicly_queryable,
                'show_ui'               => (int) $show_ui,
                'show_in_menu'          => (int) $show_in_menu,
                'show_in_nav_menus'     => (int) $show_in_nav_menus,
                'show_in_admin_bar'     => (int) $show_in_admin_bar,
                'show_in_rest'          => (int) $show_in_rest,
                'has_archive'           => (int) $has_archive,
                'rewrite_slug'          => $rewrite_slug,
                'query_var'             => (int) $query_var,
                'can_export'            => (int) $can_export,
                'delete_with_user'      => (int) $delete_with_user,
                'supports'              => maybe_serialize( $supports ),
                'taxonomies'            => maybe_serialize( $taxonomies ),
                'capabilities'          => maybe_serialize( $capabilities ),
                'flush_rewrite_rules'   => (int) $flush_rewrite_rules,
            )
        );

        if ( $result === false ) {
            $this->log_error( 'EAAR: Failed to insert post type: ' . $this->_wpdb->last_error );
            return false;
        }

        return intval( $this->_wpdb->insert_id );
    }

    /**
     * Check if post type slug is valid for insertion.
     *
     * Validates that a post type with the same slug doesn't already exist.
     *
     * @since 1.0.0
     * @access private
     *
     * @param string $post_type_slug The post type slug to validate.
     * @return bool                  True if valid (doesn't exist), false otherwise.
     */
    private function is_post_type_valid( $post_type_slug ): bool {
        $result = $this->_wpdb->get_results(
            $this->_wpdb->prepare(
                "SELECT post_type_id FROM %i WHERE post_type_slug = %s",
                $this->_post_type_table,
                $post_type_slug
            ),
            OBJECT
        );
        
        if ( $result === null ) {
            $this->log_error( 'EAAR: Database error in is_post_type_valid: ' . $this->_wpdb->last_error );
            return false;
        }
        
        return count( $result ) === 0;
    }

    /**
     * Get all post types from the database.
     *
     * @since 1.0.0
     *
     * @return array|null Array of post type objects, null on error.
     */
    function get_post_types(): array|null {
        $result = $this->_wpdb->get_results(
            $this->_wpdb->prepare(
                "SELECT * FROM %i",
                $this->_post_type_table
            ),
            OBJECT
        );
        
        if ( $result === null && ! empty( $this->_wpdb->last_error ) ) {
            $this->log_error( 'EAAR: Failed to get post types: ' . $this->_wpdb->last_error );
        }
        
        return $result;
    }

    /**
     * Get post types for admin settings page with post counts.
     *
     * Includes a count of published posts for each post type.
     * Supports pagination, ordering, and search functionality.
     *
     * @since 1.0.0
     *
     * @param string $orderby   Column to order by. Default 'post_type_id'.
     * @param string $order     Order direction 'asc' or 'desc'. Default 'asc'.
     * @param int    $per_page  Number of results per page. Default 20.
     * @param int    $offset    Offset for pagination. Default 0.
     * @param string $search    Search term for name/description. Default ''.
     * @return array            Array of post type data with post counts.
     */
    public function get_post_types_for_settings( $orderby = 'post_type_id', $order = 'asc', $per_page = 20, $offset = 0, $search = '' ): array {

        // Build query based on whether search is provided
        if ( trim( $search ) === "" ) {
            $result = $this->_wpdb->get_results(
                $this->_wpdb->prepare(
                    "SELECT *, 
                    (SELECT COUNT(post_status) FROM %i WHERE a.post_type_slug = post_type) as count
                    FROM %i a
                    ORDER BY %i " . ( ( $order === 'desc' ) ? 'DESC' : 'ASC' ) . "
                    LIMIT %d OFFSET %d",
                    $this->_wpdb->prefix . 'posts',
                    $this->_post_type_table,
                    $orderby,
                    $per_page,
                    $offset
                ),
                ARRAY_A
            );
        } else {
            $like = '%' . $this->_wpdb->esc_like( $search ) . '%';
            $result = $this->_wpdb->get_results(
                $this->_wpdb->prepare(
                    "SELECT *, 
                    (SELECT COUNT(post_status) FROM %i WHERE a.post_type_slug = post_type) as count
                    FROM %i a
                    WHERE (`name` LIKE %s OR `description` LIKE %s)
                    ORDER BY %i " . ( ( $order === 'desc' ) ? 'DESC' : 'ASC' ) . "
                    LIMIT %d OFFSET %d",
                    $this->_wpdb->prefix . 'posts',
                    $this->_post_type_table,
                    $like, $like,
                    $orderby,
                    $per_page,
                    $offset
                ),
                ARRAY_A
            );
        }

        if ( $result === null ) {
            $this->log_error( 'EAAR: Failed to get post types for settings: ' . $this->_wpdb->last_error );
            return array();
        }

        return $result;
    }

    /**
     * Get a single post type by ID.
     *
     * @since 1.0.0
     *
     * @param int $post_type_id The post type ID.
     * @return object|null      Post type object or null if not found/error.
     */
    public function get_post_type_by_id( $post_type_id ): ?object {
        $result = $this->_wpdb->get_row(
            $this->_wpdb->prepare(
                "SELECT * FROM %i WHERE post_type_id = %d",
                $this->_post_type_table,
                $post_type_id
            ),
            OBJECT
        );
        
        if ( $result === null && ! empty( $this->_wpdb->last_error ) ) {
            $this->log_error( 'EAAR: Failed to get post type by ID: ' . $this->_wpdb->last_error );
        }
        
        return $result;
    }

    /**
     * Get total count of post types for pagination.
     *
     * @since 1.0.0
     *
     * @param string $search Search term to filter by. Default ''.
     * @return int           Total number of post types.
     */
    public function get_post_type_total_items( $search = '' ): int {
        if ( trim( $search ) === "" ) {
            $result = $this->_wpdb->get_var(
                $this->_wpdb->prepare(
                    "SELECT COUNT(*) FROM %i",
                    $this->_post_type_table
                )
            );
        } else {
            $like = '%' . $this->_wpdb->esc_like( $search ) . '%';
            $result = $this->_wpdb->get_var(
                $this->_wpdb->prepare(
                    "SELECT COUNT(*) FROM %i 
                    WHERE (`name` LIKE %s OR `description` LIKE %s)",
                    $this->_post_type_table,
                    $like, $like
                )
            );
        }
        
        if ( $result === null ) {
            $this->log_error( 'EAAR: Failed to get post type total items count: ' . $this->_wpdb->last_error );
            return 0;
        }
        
        return intval( $result );
    }

    /**
     * Count posts for a specific post type.
     *
     * @since 1.0.0
     *
     * @param string $post_type_slug The post type slug to count.
     * @return int                   Number of posts of this type.
     */
    public function count_posts_by_post_type( $post_type_slug ): int {
        $result = $this->_wpdb->get_var(
            $this->_wpdb->prepare(
                "SELECT COUNT(*) FROM %i WHERE post_type = %s",
                $this->_wpdb->prefix . 'posts',
                $post_type_slug
            )
        );
        
        if ( $result === null ) {
            $this->log_error( 'EAAR: Failed to count posts by post type: ' . $this->_wpdb->last_error );
            return 0;
        }
        
        return intval( $result );
    }

    /**
     * Update an existing post type in the database.
     *
     * Updates all post type settings and sanitizes input data.
     *
     * @since 1.0.0
     *
     * @param int   $post_type_id The post type ID to update.
     * @param array $fields       Array of field values to update.
     * @return bool               True on success, false on failure.
     */
    public function update_post_type( $post_type_id, $fields ): bool {

        // Sanitize and prepare data for update
        $data = array(
            'name'                  => sanitize_text_field( $fields['name'] ),
            'singular_name'         => sanitize_text_field( $fields['singular_name'] ),
            'description'           => sanitize_textarea_field( $fields['description'] ),
            'menu_position'         => isset( $fields['menu_position'] ) ? intval( $fields['menu_position'] ) : null,
            'menu_icon'             => $this->sanitize_menu_icon( $fields['menu_icon'] ),
            'public'                => (int) $fields['public'],
            'hierarchical'          => (int) $fields['hierarchical'],
            'exclude_from_search'   => (int) $fields['exclude_from_search'],
            'publicly_queryable'    => (int) $fields['publicly_queryable'],
            'show_ui'               => (int) $fields['show_ui'],
            'show_in_menu'          => (int) $fields['show_in_menu'],
            'show_in_nav_menus'     => (int) $fields['show_in_nav_menus'],
            'show_in_admin_bar'     => (int) $fields['show_in_admin_bar'],
            'show_in_rest'          => (int) $fields['show_in_rest'],
            'has_archive'           => (int) $fields['has_archive'],
            'rewrite_slug'          => $fields['rewrite_slug'] ? sanitize_title( $fields['rewrite_slug'] ) : null,
            'query_var'             => (int) $fields['query_var'],
            'can_export'            => (int) $fields['can_export'],
            'delete_with_user'      => (int) $fields['delete_with_user'],
            'supports'              => $fields['supports'],
            'capabilities'          => $fields['capabilities'],
            'flush_rewrite_rules'   => (int) $fields['flush_rewrite_rules'],
        );

        $result = $this->_wpdb->update(
            $this->_post_type_table,
            $data,
            array( 'post_type_id' => $post_type_id ),
            null,
            array( '%d' )
        );

        if ( $result === false ) {
            $this->log_error( 'EAAR: Failed to update post type ID ' . $post_type_id . ': ' . $this->_wpdb->last_error );
            return false;
        }

        return true;
    }

    /**
     * Reset flush_rewrite_rules flag for a post type.
     *
     * Used after rewrite rules have been flushed to prevent repeated flushing.
     *
     * @since 1.0.0
     *
     * @param int $post_type_id The post type ID to update.
     * @return void
     */
    function update_post_type_flush( $post_type_id ): void {
        $result = $this->_wpdb->update(
            $this->_post_type_table,
            array( 'flush_rewrite_rules' => 0 ),
            array( 'post_type_id' => $post_type_id ),
            array( '%d' ),
            array( '%d' )
        );

        if ( $result === false ) {
            $this->log_error( 'EAAR: Failed to update post type flush setting for ID ' . $post_type_id . ': ' . $this->_wpdb->last_error );
        }
    }

    /**
     * Delete a post type from the database.
     *
     * By default, preserves posts and meta fields for safety.
     * Optionally can delete all associated content.
     *
     * @since 1.0.0
     *
     * @param int  $post_type_id      The post type ID to delete.
     * @param bool $delete_associated Whether to delete posts and meta fields. Default false.
     * @return bool                   True on success, false on failure.
     */
    function delete_post_type( $post_type_id, $delete_associated = false ): bool {
        // Get the post_type_slug for associated data cleanup
        $post_type_slug = $this->_wpdb->get_var(
            $this->_wpdb->prepare(
                "SELECT post_type_slug FROM %i WHERE post_type_id = %d",
                $this->_post_type_table,
                $post_type_id
            )
        );

        if ( is_null( $post_type_slug ) ) {
            if ( ! empty( $this->_wpdb->last_error ) ) {
                $this->log_error( 'EAAR: Database error getting post_type_slug for deletion: ' . $this->_wpdb->last_error );
            }
            return false;
        }

        // Delete the post type definition
        $result = $this->_wpdb->delete(
            $this->_post_type_table,
            array( 'post_type_id' => $post_type_id ),
            array( '%d' )
        );

        if ( $result === false ) {
            $this->log_error( 'EAAR: Failed to delete post type ID ' . $post_type_id . ': ' . $this->_wpdb->last_error );
            return false;
        }

        // Handle associated data deletion if requested
        if ( $delete_associated ) {
            // Delete all posts of this type using WordPress functions for proper cleanup
            $post_ids = $this->_wpdb->get_col(
                $this->_wpdb->prepare(
                    "SELECT ID FROM %i WHERE post_type = %s",
                    $this->_wpdb->prefix . 'posts',
                    $post_type_slug
                )
            );

            $deleted_posts_count = 0;
            if ( ! empty( $post_ids ) ) {
                foreach ( $post_ids as $post_id ) {
                    if ( wp_delete_post( $post_id, true ) ) { // Force delete (skip trash)
                        $deleted_posts_count++;
                    }
                }
            }

            // Delete all meta field definitions for this post type
            $deleted_meta_count = $this->_wpdb->delete(
                $this->_meta_table,
                array( 'post_type_slug' => $post_type_slug ),
                array( '%s' )
            );

            if ( $deleted_meta_count === false ) {
                $this->log_error( 'EAAR: Failed to delete meta fields for post type ' . $post_type_slug . ': ' . $this->_wpdb->last_error );
                $deleted_meta_count = 0;
            }

            $this->log_error( "EAAR: Deleted post type '$post_type_slug' with $deleted_posts_count posts and $deleted_meta_count meta fields" );
        } else {
            // Log what we're preserving
            $orphaned_posts = $this->_wpdb->get_var(
                $this->_wpdb->prepare(
                    "SELECT COUNT(*) FROM %i WHERE post_type = %s",
                    $this->_wpdb->prefix . 'posts',
                    $post_type_slug
                )
            );
            
            $orphaned_meta = $this->_wpdb->get_var(
                $this->_wpdb->prepare(
                    "SELECT COUNT(*) FROM %i WHERE post_type_slug = %s",
                    $this->_meta_table,
                    $post_type_slug
                )
            );
            
            $this->log_error( "EAAR: Deleted post type '$post_type_slug' but preserved $orphaned_posts posts and $orphaned_meta meta fields" );
        }
        
        return true;
    }

    /* ===================================================================
     * UTILITY METHODS
     * =================================================================== */

    /**
     * Sanitize menu icon input.
     *
     * Handles different menu icon formats:
     * - Dashicons (dashicons-*)
     * - Data URIs (data:*)
     * - URLs (http/https)
     * - Special value 'none'
     *
     * @since 1.0.0
     * @access private
     *
     * @param string $icon The icon value to sanitize.
     * @return string|null Sanitized icon value or null if empty.
     */
    private function sanitize_menu_icon( $icon ): ?string {
        $icon = trim( $icon );
        
        if ( $icon === '' || $icon === null ) {
            return null;
        }
        
        if ( $icon === 'none' ) {
            return 'none';
        }
        
        if ( strpos( $icon, 'dashicons-' ) === 0 ) {
            return sanitize_text_field( $icon );
        }
        
        if ( strpos( $icon, 'data:' ) === 0 ) {
            return esc_attr( $icon );
        }
        
        if ( preg_match( '#^https?://#', $icon ) ) {
            return esc_url_raw( $icon );
        }
        
        // Fallback: treat as dashicon class
        return sanitize_text_field( $icon );
    }

}
