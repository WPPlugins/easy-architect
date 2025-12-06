<?php
/**
 * EAAR_Post_Type
 * Handles registration of custom post types and their default taxonomy.
 *
 * @package Easy_Architect
 */
class EAAR_Post_Type {

    /**
     * Database instance for post type operations.
     *
     * @since 1.0.0
     * @var EAAR_Database
     */
    private EAAR_Database $_eaardb;

    /**
     * Collection of all registered post_type_slug(s)
     *
     * @since 1.1.8
     * @var array
     */
    private array $_custom_post_type_slugs;

    /**
     * Associative array meta_key => type
     *
     * @since 1.1.8
     * @var array
     */
    private array $_custom_meta_types;

    /**
     * Associative array meta_key => label
     *
     * @since 1.1.8
     * @var array
     */
    private array $_custom_meta_labels;

    /**
     * Has the standard date_time format
     *
     * @since 1.1.8
     * @var string
     */
    private string $_date_time_format;

    /**
     * Constructor: Sets up hooks and loads the post type menu.
     *
     * Initializes the database connection and registers WordPress hooks
     * for post type registration during the 'init' action.
     *
     * @since 1.0.0
     */
    public function __construct() {
        global $eaardb;
        $this->_eaardb = $eaardb;
        $this->_custom_post_type_slugs = [];
        $this->_custom_meta_types = [];
        $this->_custom_meta_labels = [];
        $this->_date_time_format = get_option('date_format') . ' ' . get_option('time_format');
        
        add_action( 'init', [$this, 'init'] );
        add_action( 'pre_get_posts', [$this, 'pre_get_posts'] );
        add_action( 'restrict_manage_posts', [$this, 'add_taxonomy_dropdowns'] );
        add_action( 'load-edit.php', [$this, 'load_meta_data_for_list_table'] );
        
        // For the built-in 'post' type
        add_filter( 'manage_post_posts_columns', [$this, 'add_post_type_columns'] );
        add_action( 'manage_post_posts_custom_column', [$this, 'render_post_type_custom_columns'], 10, 2 );
    }

    /**
     * Register all custom post types from the database and their default taxonomy.
     *
     * Retrieves all custom post types from the database and registers them
     * with WordPress using register_post_type(). Also creates a default
     * hierarchical taxonomy for each post type.
     *
     * @since 1.0.0
     * @return void
     */
    public function init(): void {

        $post_type_items = $this->_eaardb->get_post_types();

        foreach ($post_type_items as $item) {

            $labels = $this->generate_labels_from_core( $item->singular_name, $item->name );

            // Unserialize array fields if needed
            $supports     = $this->normalize_supports($item->supports);
            $taxonomies   = !empty($item->taxonomies)   ? maybe_unserialize($item->taxonomies)   : array();
            $capabilities = !empty($item->capabilities) ? maybe_unserialize($item->capabilities) : array();
            $rewrite_slug = !empty($item->rewrite_slug) ? $item->rewrite_slug : $item->post_type_slug;

            $args = array(
                'labels'                => $labels,
                'description'           => $item->description,
                'public'                => $item->public === "1" ? true : false,
                'hierarchical'          => $item->hierarchical === "1" ? true : false,
                'exclude_from_search'   => $item->exclude_from_search === "1" ? true : false,
                'publicly_queryable'    => $item->publicly_queryable === "1" ? true : false,
                'show_ui'               => $item->show_ui === "1" ? true : false,
                'show_in_menu'          => $item->show_in_menu === "1" ? true : false,
                'show_in_nav_menus'     => $item->show_in_nav_menus === "1" ? true : false,
                'show_in_admin_bar'     => $item->show_in_admin_bar === "1" ? true : false,
                'show_in_rest'          => $item->show_in_rest === "1" ? true : false,
                'menu_position'         => intval($item->menu_position),
                'menu_icon'             => $item->menu_icon,
                'capability_type'       => 'post',
                'capabilities'          => $capabilities,
                'supports'              => $supports,
                'taxonomies'            => $taxonomies,
                'has_archive'           => $item->has_archive === "1" ? true : false,
                'rewrite'               => array( 'slug' => $rewrite_slug ),
                'query_var'             => $item->query_var === "1" ? true : false,
                'can_export'            => $item->can_export === "1" ? true : false,
                'delete_with_user'      => $item->delete_with_user === "1" ? true : false,
            );

            // Register the custom post type
            register_post_type( $item->post_type_slug, $args );
            array_push($this->_custom_post_type_slugs, $item->post_type_slug);
            
            // Register post-type-specific hooks
            add_filter( "manage_edit-{$item->post_type_slug}_sortable_columns", [$this, 'sortable_meta_columns'] );
            add_filter( "manage_{$item->post_type_slug}_posts_columns", [$this, 'add_post_type_columns'] );
            add_action( "manage_{$item->post_type_slug}_posts_custom_column", [$this, 'render_post_type_custom_columns'], 10, 2 );

            // Register a default hierarchical taxonomy ("Categories") for this post type
            $labels = array(
                'name'              => _x( 'Categories', 'taxonomy general name', 'easy-architect' ),
                'singular_name'     => _x( 'Category', 'taxonomy singular name', 'easy-architect' ),
                'search_items'      => __( 'Search Category', 'easy-architect' ),
                'all_items'         => __( 'All Categories', 'easy-architect' ),
                'parent_item'       => __( 'Parent Category', 'easy-architect' ),
                'parent_item_colon' => __( 'Parent Category:', 'easy-architect' ),
                'edit_item'         => __( 'Edit Category', 'easy-architect' ),
                'update_item'       => __( 'Update Category', 'easy-architect' ),
                'add_new_item'      => __( 'Add New Category', 'easy-architect' ),
                'new_item_name'     => __( 'New Category Name', 'easy-architect' ),
                'menu_name'         => __( 'Categories', 'easy-architect' ),
            );

            $taxonomy = sanitize_key( $item->post_type_slug . '-category' );

            $tax_args = array(
                'labels'            => $labels,
                'hierarchical'      => true,
                'show_ui'           => true,
                'show_admin_column' => true,
                'query_var'         => true,
                'show_in_rest'      => true,
                'rewrite'           => array( 'slug' => $taxonomy ),
            );
            register_taxonomy( $taxonomy, array( $item->post_type_slug ), $tax_args );

            // Flush rewrite rules if needed, then mark as flushed
            if ($item->flush_rewrite_rules === "1") {
                flush_rewrite_rules();
                $this->_eaardb->update_post_type_flush($item->post_type_id);
            }
        }
    }

    /**
     * Normalize the supports array for custom post type registration.
     *
     * Converts the serialized supports value to an array and handles special cases,
     * such as when both 'editor' and 'notes' are selected, to ensure correct
     * registration format for WordPress.
     *
     * @since 1.2.0
     * @param string $raw_supports The serialized supports value from the database.
     * @return array The normalized supports array for register_post_type().
     */
    private function normalize_supports(string $raw_supports): array {
        $supports = maybe_unserialize($raw_supports);
        if (!is_array($supports)) {
            return [];
        }
        if (in_array('editor', $supports) && in_array('notes', $supports)) {
            $supports = array_diff($supports, ['notes']);
            $supports['editor'] = ['notes' => true];
        }
        return $supports;
    }

    /**
     * Generate custom post type labels based on the current locale's "post" labels,
     * replacing the core singular/plural with the user's input.
     *
     * @since 1.0.0
     * @param string $user_singular The user-supplied singular name (e.g. "Auto").
     * @param string $user_plural   The user-supplied plural name (e.g. "Autos").
     * @return array                The labels array for register_post_type.
     */
    public function generate_labels_from_core( string $user_singular, string $user_plural ): array {
        // Get the translated labels for the built-in "post" post type
        $core_labels = get_post_type_object( 'post' )->labels;

        // Find the core singular and plural
        $core_singular = $core_labels->singular_name;
        $core_plural   = $core_labels->name;

        // Also prepare lowercase versions
        $core_singular_lc = mb_strtolower($core_singular);
        $core_plural_lc   = mb_strtolower($core_plural);
        $user_singular_lc = mb_strtolower($user_singular);
        $user_plural_lc   = mb_strtolower($user_plural);

        $labels = [];
        foreach ( (array) $core_labels as $key => $label ) {
            if (!is_string($label) || $label === '') {
                $labels[$key] = $label;
                continue;
            }
            // Replace plural and singular, both original and lowercase
            $label = str_replace( $core_plural, $user_plural, $label );
            $label = str_replace( $core_singular, $user_singular, $label );
            $label = str_replace( $core_plural_lc, $user_plural_lc, $label );
            $label = str_replace( $core_singular_lc, $user_singular_lc, $label );
            $labels[ $key ] = $label;
        }

        // Optionally, set menu_name to plural for clarity
        $labels['menu_name'] = $user_plural;

        return $labels;
    }

    /**
     * Load meta data for the current post type before the list table is rendered.
     *
     * Populates internal arrays for meta types and columns from the database.
     * Runs on load-edit.php to ensure data is available before columns are rendered.
     *
     * @since 1.1.8
     * @return void
     */
    public function load_meta_data_for_list_table(): void {
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- post_type parameter only used to filter displayed columns, not for data modification
        $post_type = EAAR_Helpers::get('post_type', 'key', 'post');
        
        if (!(in_array($post_type, $this->_custom_post_type_slugs) || $post_type === 'post')) {
            return;
        }
        
        // Get meta data array of objects
        $meta = $this->_eaardb->get_meta_by_post_type_slug($post_type);
        
        // Create assoc array meta_key => type
        $this->_custom_meta_types = array_reduce($meta, function($result, $object) {
            $result[$object->meta_key] = $object->type;
            return $result;
        }, []);
        
        // Create assoc array meta_key => label
        $this->_custom_meta_labels = array_reduce($meta, function($result, $object) {
            $result[$object->meta_key] = $object->label;
            return $result;
        }, []);
    }

    /**
     * Modify the query for sorting by custom meta fields.
     *
     * Only runs on the main query in admin edit screens (edit.php).
     * Modifies the query to add meta_query and adjust orderby based on the custom field type.
     *
     * @since 1.1.8
     * @param WP_Query $query The WP_Query instance (passed by reference).
     * @return void
     */
    public function pre_get_posts($query): void {
        // Only run on main query in admin edit screens
        if (!$query->is_main_query() || !is_admin()) {
            return;
        }

        global $pagenow;
        // Only run on edit.php (the list table screen)
        if ($pagenow !== 'edit.php') {
            return;
        }

        global $post_type;
        if (!(in_array($post_type, $this->_custom_post_type_slugs) || $post_type === 'post')) {
            return;
        }

        $orderby = $query->get('orderby');
        if (empty($orderby) || !array_key_exists($orderby, $this->_custom_meta_types)) {
            return;
        }

        $type = $this->_custom_meta_types[$orderby];
        
        $query->set('meta_query', array(
            'relation' => 'OR',
            array(
                'key'     => $orderby,
                'compare' => 'NOT EXISTS',
            ),
            array(
                'key'     => $orderby,
                'compare' => 'EXISTS',
            ),
        ) );

        switch ($type) {
            case 'image':
            case 'gallery':
            case 'number':
                $query->set('orderby', 'meta_value_num');
                break;
            case 'datetime':
            case 'text':
                $query->set('orderby', 'meta_value');
                break;
        }
    }

    /**
     * Display taxonomy dropdown filters on the edit screen
     * for all Easy Architect custom post types.
     *
     * @since 1.1.8
     * @param string $post_type The post type slug (e.g. "movie").
     * @param string $which     The location of the extra table nav markup: 'top' or 'bottom'.
     * @return void
     */
    public function add_taxonomy_dropdowns($post_type, $which = 'top'): void {

        if ( !in_array($post_type, $this->_custom_post_type_slugs) ) {
            return;
        }

        $taxonomies = get_object_taxonomies($post_type, 'object');

        foreach ($taxonomies as $tax_obj) {
            $terms = get_terms(['taxonomy' => $tax_obj->name, 'hide_empty' => true, 'fields' => 'ids']);
            // Skip if taxonomy is built-in or no terms available
            if ($tax_obj->_builtin || count($terms) === 0 ) {
                continue;
            }

            // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Taxonomy filter parameter only used to filter displayed posts, not for data modification
            $selected_term = EAAR_Helpers::get($tax_obj->name, 'text', '0');

            $args = array(
                'show_option_all' => $tax_obj->labels->all_items,
                'taxonomy' => $tax_obj->name,
                'name' => $tax_obj->name,
                'value_field' => 'slug',
                'orderby' => 'name',
                'selected' => $selected_term,
                'hierarchical' => $tax_obj->hierarchical,
                'show_count' => true,
                'hide_empty' => true,
                'fields' => 'all',
            );

            wp_dropdown_categories($args);
        }
    }

    /**
     * Add custom meta columns to the post type list table.
     *
     * Inserts custom meta field columns between the core columns (title, author)
     * and the remaining columns (date, categories, etc.).
     *
     * @since 1.1.8
     * @param array $posts_columns An associative array of column headings.
     * @return array               Modified associative array of column headings.
     */
    public function add_post_type_columns($posts_columns): array {
        // Split base columns
        $split = ['cb', 'title', 'author'];
        $base_columns = array_intersect_key($posts_columns, array_flip($split));
        $append_columns = array_diff_key($posts_columns, $base_columns);

        // Place custom columns in the middle
        return array_merge($base_columns, $this->_custom_meta_labels, $append_columns);
    }

    /**
     * Render custom meta field values in the post list table.
     * 
     * Fires for each custom column, displaying the appropriate content
     * based on the meta field type (image, gallery, datetime, number, text).
     *
     * @since 1.1.8
     * @param string $column_name The name of the column to display.
     * @param int    $post_id     The current post ID.
     * @return void
     */
    public function render_post_type_custom_columns($column_name, $post_id): void {
        // Check if this column is one of our custom meta columns
        if (!isset($this->_custom_meta_types[$column_name])) {
            return;
        }
        
        $meta_value = get_post_meta($post_id, $column_name, true);
        if (empty($meta_value)) {
            echo '—';
            return;
        }    

        $type = $this->_custom_meta_types[$column_name];
        switch ($type) {
            case 'image':
                echo wp_get_attachment_image($meta_value, 'thumbnail', false, ['style' => 'width:64px;height:64px;']);
                break;
            case 'gallery':
                $this->render_gallery($meta_value);
                break;
            case 'datetime':
                echo esc_html( date_i18n($this->_date_time_format, strtotime($meta_value)) );
                break;
            case 'number':
                echo esc_html( number_format_i18n( $meta_value, 2 ) );
                break;
            case 'text':
                $text = wp_trim_words($meta_value, 15, ' (...)');
                echo esc_html($text);
                break;
        }
    }

    /**
     * Render a gallery grid in the list table cell.
     *
     * Displays up to 4 thumbnail images in a grid layout with an overflow
     * indicator if more images exist in the gallery.
     *
     * @since 1.1.8
     * @param array $meta_value Array of attachment IDs.
     * @return void
     */
    private function render_gallery($meta_value): void {
        if (!is_array($meta_value) || empty($meta_value)) {
            echo '—';
            return;
        }
        
        $count_images = count($meta_value);
        $count_render_max = 4;
        $count = min($count_render_max, $count_images);

        echo "<div style='position:relative;display:grid;grid-template-columns:repeat(" . esc_attr($count) . ", 1fr);gap:2px;aspect-ratio:1/1;height:64px'>";

        for ($i=0; $i < $count ; $i++) {
            $object_position = get_post_meta($meta_value[$i], 'eaar_object_position', true);
            $object_position = !empty($object_position) ? $object_position : '50% 50%';
            echo '<div style="overflow:hidden;">';
            echo wp_get_attachment_image($meta_value[$i], 'thumbnail', false, [
                'style' => 'object-fit:cover;object-position:' . esc_attr($object_position) . ';height:100%;width:100%;'
            ]);
            echo '</div>';
        }
        if ($count_images > $count_render_max) {
            echo '<span style="position:absolute;top:50%;right:0;background:black;border-radius:50%;color:white;transform:translate(0, -50%);">+' . esc_html($count_images - $count_render_max) . '</span>';
        }

        echo '</div>';
    }

    /**
     * Add custom meta columns as sortable columns in the list table.
     *
     * Makes custom meta fields sortable, excluding image and gallery types
     * which cannot be meaningfully sorted.
     *
     * @since 1.1.8
     * @param array $sortable_columns An array of sortable columns.
     * @return array                  Modified array of sortable columns.
     */
    public function sortable_meta_columns($sortable_columns): array {
        foreach ($this->_custom_meta_types as $key => $value) {
            if ($value === 'image' || $value === 'gallery') {
                continue;
            }
            $sortable_columns[$key] = $key;
        }
        return $sortable_columns;
    }

}
