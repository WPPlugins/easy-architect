<?php
/**
 * EAAR_Meta_Menu
 * Handles the admin UI for managing custom meta fields for each post type.
 *
 * @package Easy_Architect
 */
class EAAR_Meta_Menu {

    /**
     * The list table instance for displaying meta fields.
     *
     * @since 1.0.0
     * @var EAAR_Meta_List_Table|null
     */
    private ?EAAR_Meta_List_Table $_list_table = null;

    /**
     * Constructor: Sets up hooks for admin menu, scripts, and screen options.
     *
     * Initializes all WordPress hooks needed for the meta field management interface.
     *
     * @since 1.0.0
     */
    function __construct() {
        add_action( 'admin_enqueue_scripts', [$this, 'admin_enqueue_scripts'] );
        add_action( 'admin_menu', [$this, 'admin_menu'] );
        add_filter( 'set-screen-option', [$this, 'set_screen_option'], 10, 3);
    }

    /**
     * Enqueue admin scripts and styles for the meta menu.
     *
     * Only loads assets when the list table is properly initialized to avoid
     * unnecessary resource loading on unrelated admin pages.
     *
     * @since 1.0.0
     * @param string $hook_suffix The current admin page hook suffix.
     * @return void
     */
    function admin_enqueue_scripts($hook_suffix): void {
        if (is_null($this->_list_table)) {
            return;
        }
 
        wp_enqueue_script(
            'eaar-js-sortable-meta-list-table',
            EAAR_PLUGIN_URL . 'admin/js/sortable-meta-list-table.js',
            array(),
            EAAR_VERSION,
            true
        );

        wp_localize_script( 
            'eaar-js-sortable-meta-list-table',
            'EAAR_LOCALIZE',
            [
                'rest_nonce' => wp_create_nonce('wp_rest')
            ]
        );

        wp_enqueue_style(
            'eaar-meta-menu-style',
            EAAR_PLUGIN_URL . 'admin/css/list-table-extra.css',
            array(),
            EAAR_VERSION
        );
    }

    /**
     * Register the "Meta" submenu for each post type.
     *
     * Creates submenu pages under each supported post type's admin menu
     * for managing custom meta fields.
     *
     * @since 1.0.0
     * @return void
     */
    function admin_menu(): void {
        $post_types_slugs = $this->get_post_type_slugs();

        foreach ($post_types_slugs as $slug) {
            // Add submenu page for each supported post type
            $parent_slug = ($slug === 'post') ? 'edit.php' : 'edit.php?post_type=' . $slug;
            $menu_slug = 'eaar_' . $slug . '_meta_menu';
            
            $hook_suffix = add_submenu_page( 
                $parent_slug, 
                __('Meta', 'easy-architect'), 
                __('Meta', 'easy-architect'), 
                'manage_options', 
                $menu_slug,
                function () use ($slug) {
                    $this->render_meta_menu_page($slug);
                },
                null
            );
            add_action("load-$hook_suffix", function() use ($slug) {
                $this->on_load_meta_menu_page($slug);
            });
        }           
    }

    /**
     * Callback for loading a meta menu page: processes actions and sets up the list table.
     *
     * @param string $post_type_slug
     * @return void
     */
    function on_load_meta_menu_page($post_type_slug): void {
        $this->process_form_submit($post_type_slug);

        $wp_post_type_obj = get_post_type_object($post_type_slug);
        $this->screen_options($wp_post_type_obj);

        $this->_list_table = new EAAR_Meta_List_Table($post_type_slug);
        //$this->_list_table->process_actions();  // Handled by the form submit
        //$this->_list_table->process_bulk_actions(); // Handled by the form submit
    }

    /**
     * Render the meta menu page UI.
     *
     * @param string $post_type_slug
     * @return void
     */
    function render_meta_menu_page($post_type_slug): void {
        settings_errors('eaar_meta');
        $this->_list_table->prepare_items();
        ?>
        <div class="wrap nosubsub">
            <h1 class="wp-heading-inline"><?php esc_html_e('Meta', 'easy-architect'); ?></h1>
            <hr class="wp-header-end">
            <div id="ajax-response"></div>

            <form class="search-form wp-clearfix" method="post">
                <?php $this->_list_table->search_box( __( 'Search Meta', 'easy-architect' ), 'search_id' ); ?>
            </form>
           
            <div id="col-container" class="wp-clearfix">
                <div id="col-left">
                    <div class="col-wrap">
                        <div class="form-wrap">
                            <h2><?php esc_html_e('Add Meta', 'easy-architect'); ?></h2>
                            <form id="addmeta" method="post" class="validate">
                                <input type="hidden" name="eaar_action" value="add_meta">
                                <?php wp_nonce_field('eaar_add_meta', 'eaar_wpnonce'); ?>
                                <div class="form-field form-required meta-label-wrap">
                                    <label for="meta-label"><?php esc_html_e('Name (label)', 'easy-architect'); ?></label>
                                    <input name="meta-label" id="meta-label" type="text" value size="36" aria-required="true" aria-describedby="label-description" required>
                                    <p id="label-description"><?php esc_html_e('The name is how it appears on your site.', 'easy-architect'); ?></p>
                                </div>
                                <div class="form-field meta-type-wrap">
                                    <label for="meta-type"><?php esc_html_e('Type', 'easy-architect'); ?></label>
                                    <select name="meta-type" id="meta-type" aria-required="true" aria-describedby="type-description" required>
                                        <?php foreach (EAAR_Meta::get_available_types() as $key => $value): ?>
                                            <option value="<?php echo esc_attr($key); ?>">
                                                <?php echo esc_html($value['label']); ?>
                                            </option>
                                        <?php endforeach; ?>
                                    </select>
                                    <p id="type-description"><?php esc_html_e('Select the type of your custom meta field.', 'easy-architect'); ?></p>
                                </div>
                                <div class="form-field meta-description-wrap">
                                    <label for="meta-description"><?php esc_html_e('Description', 'easy-architect'); ?></label>
                                    <textarea name="meta-description" id="meta-description" rows="5" cols="40" aria-describedby="description-description"></textarea>
                                    <p id="description-description"><?php esc_html_e('The description is not prominent by default; however, some themes may show it.', 'easy-architect'); ?></p>
                                </div>
                                <p class="submit">
                                    <input type="submit" name="submit" id="submit" class="button button-primary" value="<?php esc_attr_e('Add Meta', 'easy-architect'); ?>">
                                    <span class="spinner"></span>
                                </p>
                            </form>
                        </div>
                    </div>
                </div>
                <div id="col-right">
                    <div class="col-wrap">
                        <form id="posts-filter" method="post">
                            <?php $this->_list_table->display(); ?>
                        </form>
                        <div class="form-wrap edit-meta-notes">
                            <p><?php
                                echo wp_kses(
                                    __('You can <strong>reorder</strong> your custom meta fields easily via <strong>drag and drop</strong>. <br><strong>Deleting</strong> a custom meta field will ask you whether to <strong>keep or remove</strong> the associated user <strong>data</strong>.', 'easy-architect'),
                                    array(
                                        'strong' => array(),
                                        'br'     => array(),
                                    )
                                );
                                ?>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="clear"></div>
        </div>
        <?php
    }

    /**
     * Handle the "Add Meta" form submission.
     *
     * @param string $post_type_slug
     * @return void
     */
    function process_form_submit($post_type_slug): void {
        $_POST = array_map('wp_unslash', $_POST);

        if (
            empty($_POST['eaar_action']) ||
            $_POST['eaar_action'] !== 'add_meta' ||
            ! current_user_can('manage_options')
        ) {
            if (!current_user_can('manage_options')) {
                add_settings_error('eaar_meta', 'permission_error', __('You do not have sufficient permissions to access this page.', 'easy-architect'), 'error');
            }
            return;
        }

        if (
            empty($_POST['eaar_wpnonce']) ||
            !wp_verify_nonce(sanitize_text_field($_POST['eaar_wpnonce']), 'eaar_add_meta')
        ) {
            add_settings_error('eaar_meta', 'nonce_error', __('Invalid nonce.', 'easy-architect'), 'error');
            return;
        }

        $label = !empty($_POST['meta-label']) ? sanitize_text_field($_POST['meta-label']) : '';
        if ($label === '') {
            add_settings_error('eaar_meta', 'label_empty', __('Meta label is required.', 'easy-architect'), 'error');
            return;
        }

        $available_types = EAAR_Meta::get_available_types();
        $type = !empty($_POST['meta-type']) && array_key_exists($_POST['meta-type'], $available_types)
            ? sanitize_text_field($_POST['meta-type'])
            : array_key_first($available_types);

        $meta_key = EAAR_Meta::sanitize_key($post_type_slug . ' ' . $label);
        $description = !empty($_POST['meta-description']) ? sanitize_textarea_field($_POST['meta-description']) : null;

        /** @var EAAR_Database $eaardb */
        global $eaardb;
        $response = $eaardb->insert_meta($meta_key, $post_type_slug, $label, $description, $type);

        if ($response) {
            add_settings_error('eaar_meta', 'meta_added', __('Meta added.', 'easy-architect'), 'success');
        } else {
            add_settings_error('eaar_meta', 'meta_failed', __('Failed to add meta.', 'easy-architect'), 'error');
        }
    }

    /**
     * Add screen options for the meta list table.
     *
     * @param WP_Post_Type $wp_post_type_obj
     * @return void
     */
    function screen_options($wp_post_type_obj): void {
        $args = array(
            'label' => __('Number of items per page:', 'easy-architect'),
            'default' => 20,
            'option' =>  'eaar_' . $wp_post_type_obj->name . '_per_page'
        );
        add_screen_option( 'per_page', $args );
    }

    /**
     * Filter to save screen option values.
     *
     * @param mixed $status
     * @param string $option
     * @param mixed $value
     * @return mixed
     */
    function set_screen_option($status, $option, $value) {
        if (substr($option, 0, 5) === 'eaar_') {
            return $value;
        }
        return $status;
    }

    /**
     * Get post type slugs that support meta functionality.
     * Only includes post types that have the necessary settings for custom fields.
     *
     * @return array
     */
    function get_post_type_slugs(): array {
        $wp_post_types = get_post_types([], 'names');
        $filtered = [];

        foreach ($wp_post_types as $slug) {
            $obj = get_post_type_object($slug);
            
            if (!$obj || !isset($obj->capability_type) || $obj->capability_type !== 'post') {
                continue;
            }
            
            // Only include built-in 'post' type or custom post types
            if (!($obj->_builtin === false || $slug === 'post')) {
                continue;
            }
            
            // Check if post type supports meta functionality
            if (!self::is_post_type_supports_meta($obj)) {
                continue;
            }
            
            $filtered[] = $slug;
        }

        return $filtered;
    }

    /**
     * Check if a post type has the necessary settings for meta functionality.
     * Static method so it can be used from other classes/functions.
     *
     * @param WP_Post_Type|string $post_type Post type object or slug
     * @return bool
     */
    public static function is_post_type_supports_meta($post_type): bool {
        // Handle both post type object and slug
        if (is_string($post_type)) {
            $post_type_obj = get_post_type_object($post_type);
        } else {
            $post_type_obj = $post_type;
        }
        
        if (!$post_type_obj) {
            return false;
        }
        
        // Must show UI in admin
        if (!$post_type_obj->show_ui) {
            return false;
        }
        
        // Must support custom fields
        if (!post_type_supports($post_type_obj->name, 'custom-fields')) {
            return false;
        }
        
        // Must show in REST API (for Gutenberg/Block Editor)
        if (!$post_type_obj->show_in_rest) {
            return false;
        }
        
        return true;
    }
}
