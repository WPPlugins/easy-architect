<?php
/**
 * EAAR_Meta_List_Table
 * WP_List_Table for meta fields only.
 *
 * @package Easy_Architect
 */

if (!class_exists('WP_List_Table')) {
    require_once ABSPATH . 'wp-admin/includes/class-wp-list-table.php';
}

class EAAR_Meta_List_Table extends WP_List_Table {

    /**
     * The post type slug to filter by.
     *
     * @since 1.0.0
     * @var string
     */
    private $_post_type_slug;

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
     * Sets up the list table for meta fields.
     *
     * @since 1.0.0
     * @param string $post_type_slug Post type slug to filter by.
     */
    public function __construct($post_type_slug = '') {
        global $eaardb;
        $this->_eaardb = $eaardb;
        $this->_post_type_slug = $post_type_slug;

        parent::__construct([
            'singular' => __('Meta', 'easy-architect'),
            'plural'   => __('Meta', 'easy-architect'),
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
            'cb'         => '<input type="checkbox" />',
            'label'      => __('Label', 'easy-architect'),
            'type'       => __('Type', 'easy-architect'),
            'description'=> __('Description', 'easy-architect'),
            'count'      => __('Count', 'easy-architect')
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
        $sortable = [];
        $primary  = 'label';
        $this->_column_headers = [$columns, $hidden, $sortable, $primary];

        // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Search parameter is safe for filtering display data
        $search = EAAR_Helpers::post('s');

        $total_items = $this->_eaardb->get_meta_total_items($this->_post_type_slug, $search);

        $per_page     = $this->get_items_per_page('eaar_' . $this->_post_type_slug . '_per_page');
        $current_page = $this->get_pagenum();
        $offset       = ($current_page - 1) * $per_page;

        $this->set_pagination_args([
            'total_items' => $total_items,
            'per_page'    => $per_page,
            'total_pages' => ceil($total_items / $per_page)
        ]);

        $this->items = $this->_eaardb->get_meta_for_settings(
            $this->_post_type_slug,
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
            esc_attr($item['meta_id'])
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
     * This includes the item label and action links (delete).
     *
     * @since 1.0.0
     * @param array $item The current item data.
     * @return string HTML for the primary column content.
     */
    public function column_label($item) {
        $nonce = wp_create_nonce('eaar_row_action');
        // phpcs:disable WordPress.Security.NonceVerification.Recommended -- Reading request parameters to build URL, not processing form data
        $args = [
            'page'     => isset($_REQUEST['page']) ? sanitize_text_field(wp_unslash($_REQUEST['page'])) : '',
            'meta_id'  => esc_attr($item['meta_id']),
            '_wpnonce' => $nonce
        ];
        if (isset($_REQUEST['post_type'])) {
            $args['post_type'] = sanitize_text_field(wp_unslash($_REQUEST['post_type']));
        }
        // phpcs:enable WordPress.Security.NonceVerification.Recommended

        $actions = [
            'delete' => sprintf(
                '<a href="%s">%s</a>',
                esc_url('edit.php?' . build_query(array_merge($args, ['action' => 'delete']))),
                esc_html__('Delete', 'easy-architect')
            )
        ];

        if ($item['type'] === 'datetime') {
            $label = $item['use_as_unpublish'] === '0' ? __('Enable auto-unpublish', 'easy-architect') : __('Disable auto-unpublish', 'easy-architect');
            $actions['auto_unpublish'] = sprintf(
                '<a href="%s">%s</a>',
                esc_url('edit.php?' . build_query(array_merge($args, ['action' => 'toggle_unpublish']))),
                esc_html($label)
            );
        }

        return sprintf(
            '%1$s %2$s',
            esc_html($item['label']),
            $this->row_actions($actions)
        );
    }

    /**
     * Render the type column with the translated label.
     *
     * @since 1.0.0
     * @param array $item The current item data.
     * @return string The translated type label.
     */
    public function column_type($item) {
        $type_label = EAAR_Meta::get_label_for_type($item['type']);
        
        if ($item['type'] === 'datetime' && $item['use_as_unpublish'] === '1') {
            return esc_html($type_label . ' / ' . __('unpublish', 'easy-architect'));
        }
        
        return esc_html($type_label);
    }

    public function single_row($item) {
        // Add a class and a data-id attribute for sortable JS
        printf(
            '<tr class="draggable-row" data-id="%s">',
            esc_attr($item['meta_id'])
        );
        $this->single_row_columns($item);
        echo '</tr>';
    }

    /**
     * Process single row actions (toggle_unpublish - delete is handled by AJAX modal).
     * 
     * @since 1.2.3
     * @return void
     */
    function process_actions(): void {
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Nonce verified below before processing
        $action = EAAR_Helpers::get('action');
        $meta_id = EAAR_Helpers::get('meta_id', 'int');

        if ($action !== 'toggle_unpublish' || !$meta_id) {
            return;
        }

        // Verify nonce
        $nonce = EAAR_Helpers::get('_wpnonce');
        if (!$nonce || !wp_verify_nonce($nonce, 'eaar_row_action')) {
            wp_die(esc_html__('Security check failed!', 'easy-architect'));
        }

        // Get current meta field to verify it's datetime and get current value
        $meta = $this->_eaardb->get_meta_by_id($meta_id);
        if (!$meta || $meta->type !== 'datetime') {
            wp_die(esc_html__('Invalid meta field!', 'easy-architect'));
        }

        // Toggle the value
        $new_value = $meta->use_as_unpublish === '1' ? 0 : 1;
        $this->_eaardb->update_meta_unpublish($meta_id, $new_value);
        
        // Handle scheduling based on the new state
        global $eaar_unpublish;
        if ($new_value === 1) {
            // Enabling: Schedule all existing posts with this meta field
            EAAR_Unpublish::schedule_existing_posts($meta->meta_key, $meta->post_type_slug);
        } else {
            // Disabling: Clear all scheduled events for this meta field
            EAAR_Unpublish::clear_scheduled_posts($meta->meta_key, $meta->post_type_slug);
        }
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
    public function process_bulk_actions(): void {
        // No processing needed - bulk actions are handled by AJAX modal system
    }
}