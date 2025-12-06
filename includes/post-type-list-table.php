<?php
/**
 * EAAR_Post_Type_List_Table
 * WP_List_Table for post types only.
 *
 * @package Easy_Architect
 */

if (!class_exists('WP_List_Table')) {
    require_once ABSPATH . 'wp-admin/includes/class-wp-list-table.php';
}

class EAAR_Post_Type_List_Table extends WP_List_Table {

    /**
     * Database instance for performing queries.
     *
     * @since 1.0.0
     * @var EAAR_Database
     */
    private EAAR_Database $_eaardb;

    /**
     * Constructor
     *
     * Sets up the list table for post types.
     *
     * @since 1.0.0
     */
    public function __construct() {
        global $eaardb;
        $this->_eaardb = $eaardb;

        parent::__construct([
            'singular' => __('Post Type', 'easy-architect'),
            'plural'   => __('Post Types', 'easy-architect'),
            'ajax'     => true
        ]);
    }

    /**
     * Check user permissions for AJAX requests.
     *
     * @since 1.0.0
     * @return bool True if user can manage options, false otherwise.
     */
    public function ajax_user_can() {
        return current_user_can('manage_options');
    }

    /**
     * Get the columns to be displayed in the table.
     *
     * @since 1.0.0
     * @return array Associative array of column slugs and labels.
     */
    public function get_columns() {
        return [
            'cb'             => '<input type="checkbox" />',
            'name'           => __('Name', 'easy-architect'),
            'post_type_slug' => __('Slug', 'easy-architect'),
            'description'    => __('Description', 'easy-architect'),
            'count'          => __('Count', 'easy-architect')
        ];
    }

    /**
     * Get the sortable columns in the table.
     *
     * @since 1.0.0
     * @return array Associative array of sortable column slugs and their default order.
     */
    public function get_sortable_columns() {
        return [
            'name'           => ['name', true],
            'post_type_slug' => ['post_type_slug', true],
            'count'          => ['count', true]
        ];
    }

    /**
     * Get the bulk actions available for the table.
     *
     * @since 1.0.0
     * @return array Associative array of bulk action slugs and labels.
     */
    public function get_bulk_actions() {
        return ['delete' => __('Delete', 'easy-architect')];
    }

    /**
     * Prepare the items for display in the table.
     *
     * Retrieves the items from the database and sets up pagination,
     * sorting, and other display-related settings.
     *
     * @since 1.0.0
     * @return void
     */
    public function prepare_items() {
        $columns  = $this->get_columns();
        $hidden   = [];
        $sortable = $this->get_sortable_columns();
        $primary  = 'name';
        $this->_column_headers = [$columns, $hidden, $sortable, $primary];

        // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Search parameter is safe for filtering display data
        $search = EAAR_Helpers::post('s');

        $total_items = $this->_eaardb->get_post_type_total_items($search);

        $per_page     = $this->get_items_per_page('eaar_post_types_per_page');
        $current_page = $this->get_pagenum();
        $offset       = ($current_page - 1) * $per_page;

        $this->set_pagination_args([
            'total_items' => $total_items,
            'per_page'    => $per_page,
            'total_pages' => ceil($total_items / $per_page)
        ]);

        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Reading GET parameters for table sorting, validated against allowlist
        $allowed_orderby = ['name', 'post_type_slug', 'count'];
        $orderby = EAAR_Helpers::get('orderby');
        if (!in_array($orderby, $allowed_orderby, true)) {
            $orderby = 'post_type_id';
        }
        
        $order = EAAR_Helpers::get('order');
        if (!in_array(strtolower($order), ['asc', 'desc'], true)) {
            $order = 'asc';
        }

        $this->items = $this->_eaardb->get_post_types_for_settings(
            $orderby,
            $order,
            $per_page,
            $offset,
            $search
        );
    }

    /**
     * Render the checkbox column for bulk actions.
     *
     * @since 1.0.0
     * @param array $item The current item data.
     * @return string HTML for the checkbox input.
     */
    public function column_cb($item) {
        return sprintf(
            '<input type="checkbox" name="item[]" value="%s" />',
            esc_attr($item['post_type_id'])
        );
    }

    /**
     * Render the default column output.
     *
     * @since 1.0.0
     * @param array $item The current item data.
     * @param string $column_name The name of the column to render.
     * @return string The column content.
     */
    public function column_default($item, $column_name) {
        return isset($item[$column_name]) ? esc_html($item[$column_name]) : '—';
    }

    /**
     * Render the primary column with row actions.
     *
     * This includes the item name and action links (edit, delete).
     *
     * @since 1.0.0
     * @param array $item The current item data.
     * @return string HTML for the primary column content.
     */
    public function column_name($item) {
        $nonce = wp_create_nonce('eaar_row_action');
        
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Reading request parameter to build URL, not processing form data
        $page = EAAR_Helpers::get('page');
        
        $args = [
            'page'         => $page,
            'post_type_id' => esc_attr($item['post_type_id']),
            '_wpnonce'     => $nonce
        ];

        $actions = [
            'edit' => sprintf(
                '<a href="%s">%s</a>',
                esc_url('admin.php?' . build_query(array_merge($args, ['page' => 'eaar_post_type_edit', 'action' => 'edit']))),
                esc_html__('Edit', 'easy-architect')
            ),
            'delete' => sprintf(
                '<a href="%s">%s</a>',
                esc_url('edit.php?' . build_query(array_merge($args, ['action' => 'delete']))),
                esc_html__('Delete', 'easy-architect')
            )
        ];

        return sprintf(
            '%1$s %2$s',
            esc_html($item['name']),
            $this->row_actions($actions)
        );
    }

    /**
     * Process single row actions (edit only - delete is handled by AJAX modal).
     * 
     * @since 1.0.0
     * @return void
     */
    function process_actions(): void {
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Nonce verified below before processing
        $action = EAAR_Helpers::get('action');
        $item_id = EAAR_Helpers::get('post_type_id', 'int');

        // Only process edit action for post types (delete is handled by modal)
        if ($action !== 'edit' || !$item_id) {
            return;
        }

        // Verify nonce for security
        $nonce = EAAR_Helpers::get('_wpnonce');
        if (!$nonce || !wp_verify_nonce($nonce, 'eaar_row_action')) {
            wp_die(esc_html__('Security check failed!', 'easy-architect'));
        }

        // Redirect to edit page
        $url = add_query_arg([
            'page'         => 'eaar_post_type_edit',
            'post_type_id' => $item_id
        ], admin_url('admin.php'));

        wp_safe_redirect($url);
        exit;
    }

    /**
     * Process bulk actions.
     * 
     * Bulk delete is handled by the AJAX modal system in delete-confirmation.js,
     * which intercepts form submissions and shows confirmation dialogs.
     * 
     * @since 1.0.0
     * @return void
     */
    function process_bulk_actions(): void {
        // No processing needed - bulk actions are handled by AJAX modal system
    }
}