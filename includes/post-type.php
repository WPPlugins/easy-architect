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

        add_action( 'init', [$this, 'init'] );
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
            $supports     = !empty($item->supports)     ? maybe_unserialize($item->supports)     : array();
            $taxonomies   = !empty($item->taxonomies)   ? maybe_unserialize($item->taxonomies)   : array();
            $capabilities = !empty($item->capabilities) ? maybe_unserialize($item->capabilities) : array();
            $rewrite_slug = !empty($item->rewrite_slug) ? $item->rewrite_slug : $item->post_type_slug;

            $args = array(
                'labels'                => $labels,
                'description'           => $item->description,
                'public'                => $item->public,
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

            // Ensure "Uncategorized" term exists for this taxonomy
            wp_insert_term('Uncategorized', $taxonomy, array('slug' => 'uncategorized'));

            // Flush rewrite rules if needed, then mark as flushed
            if ($item->flush_rewrite_rules === "1") {
                flush_rewrite_rules();
                $this->_eaardb->update_post_type_flush($item->post_type_id);
            }
        }
    }

    /**
     * Generate custom post type labels based on the current locale's "post" labels,
     * replacing the core singular/plural with the user's input.
     *
     * @param string $user_singular The user-supplied singular name (e.g. "Auto")
     * @param string $user_plural   The user-supplied plural name (e.g. "Autos")
     * @return array                The labels array for register_post_type
     */
    public function generate_labels_from_core( string $user_singular, string $user_plural ): array {
        // Get the translated labels for the built-in "post" post type
        $core_labels = get_post_type_labels( get_post_type_object( 'post' ) );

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

}
