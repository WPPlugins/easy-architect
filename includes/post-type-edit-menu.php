<?php
/**
 * Easy Architect - Edit Post Type Menu
 *
 * Handles the admin menu for editing custom post types.
 * @package Easy_Architect
 */
class EAAR_Post_Type_Edit_Menu {
    /**
     * The post type object being edited.
     *
     * @since 1.0.0
     * @var object|null
     */
    private ?object $_post_type_item = null;
    
    /**
     * Database instance for post type operations.
     *
     * @since 1.0.0
     * @var EAAR_Database
     */
    private EAAR_Database $_eaardb;

    /**
     * message (success/error) to show
     * @since 1.0.0
     * @var array|null
     */
    private ?array $_message = null;

    /**
     * Constructor.
     *
     * Sets up WordPress hooks for admin functionality including script enqueuing
     * and menu registration.
     *
     * @since 1.0.0
     */
    public function __construct() {
        global $eaardb;
        $this->_eaardb = $eaardb;

        add_action( 'init', [$this, 'init'], 9 );
        add_action( 'admin_enqueue_scripts', [$this, 'admin_enqueue_scripts'] );
        add_action( 'admin_menu', [$this, 'admin_menu'] );
    }

    /**
     * Process form submit before new Post Types get registered.
     *
     * See EAAR_Post_Type
     *
     * @since 1.0.0
     * @return void
     */
    function init() {
        $this->process_form_submit();
    }

    /**
     * Enqueue admin scripts and styles for the edit post type page.
     *
     * Only loads assets on the edit post type page to prevent unnecessary
     * resource loading on other admin pages.
     *
     * @since 1.0.0
     * @param string $hook_suffix The current admin page hook suffix.
     * @return void
     */
    public function admin_enqueue_scripts($hook_suffix): void {

        wp_enqueue_style(
            'eaar-hidden-menu-style',
            EAAR_PLUGIN_URL . 'admin/css/hidden-menu.css',
            [],
            EAAR_VERSION
        );

        // Only enqueue script and styles if the edit post type is initialized (prevents loading on unrelated screens)
        if (strpos($hook_suffix, 'eaar_post_type_edit') === false) {
            return;
        }

        wp_enqueue_script(
            'eaar-edit-post-type-script',
            EAAR_PLUGIN_URL . 'admin/js/edit-post-type.js',
            [],
            EAAR_VERSION,
            true
        );
        wp_enqueue_style(
            'eaar-edit-post-type-style',
            EAAR_PLUGIN_URL . 'admin/css/edit-post-type.css',
            [],
            EAAR_VERSION
        );
    }

    /**
     * Register edit page (not shown in menu -> see next function).
     *
     * Creates submenu page that's accessible via direct URL for editing
     * individual post types.
     *
     * @since 1.0.0
     * @return void
     */
    public function admin_menu(): void {
        $sub_hook_suffix = add_submenu_page(
            'options-general.php',
            __('Edit Post Type', 'easy-architect'),
            __('Edit Post Type', 'easy-architect'),
            'manage_options',
            'eaar_post_type_edit',
            [$this, 'render']
        );
        $this->add_submenu_class();
        add_action("load-$sub_hook_suffix", [$this, 'on_load_post_type_edit_page']);
    }

    /**
     * Adds a css class 'eaar-hidden-menu' to submenu page 'eaar_post_type_edit'.
     *
     * @since 1.0.0
     * @return void
     */
    public function add_submenu_class() {
        global $submenu;
            if ( ! isset( $submenu['options-general.php'] ) ) {
            return;
        }
        $options_general = $submenu['options-general.php'];
        foreach ($options_general as $key => $value) {
            if ($value[2] === 'eaar_post_type_edit') {
                $submenu['options-general.php'][$key][4] = 'eaar-hidden-menu';
            }
        }
    }

    /**
     * On load callback for the Edit Post Type page.
     *
     * @since 1.0.0
     * @return void
     */
    public function on_load_post_type_edit_page(): void {
        $this->add_message();

        $post_type_id = isset($_GET['post_type_id']) ? intval($_GET['post_type_id']) : null;
        if ($post_type_id) {
            $this->_post_type_item = $this->_eaardb->get_post_type_by_id($post_type_id);
            if ( ! $this->_post_type_item ) {
                wp_die( esc_html__('Post Type not found.', 'easy-architect') );
            }
        }
    }

    /**
     * Render the Edit Post Type form.
     *
     * @since 1.0.0
     * @return void
     */
    public function render(): void {
        if (!$this->_post_type_item) {
            echo '<div class="notice notice-error"><p>' . esc_html__('Post Type not found.', 'easy-architect') . '</p></div>';
            return;
        }
        $item = $this->_post_type_item;
        ?>
        <div class="wrap nosubsub">
            <h1 class="wp-heading-inline"><?php esc_html_e('Edit Post Type', 'easy-architect'); ?></h1>
            <hr class="wp-header-end">
            <form method="post" class="eaar-edit-post-type-form">
                <input type="hidden" name="post_type_id" value="<?php echo esc_attr($item->post_type_id); ?>">
                <input type="hidden" name="action" value="eaar_edit_post_type">
                <input type="hidden" name="post_type_slug" value="<?php echo esc_attr($item->post_type_slug); ?>">
                <?php wp_nonce_field('eaar_edit_post_type', 'eaar_wpnonce'); ?>
                <table class="form-table" role="presentation">
                    <?php
                    // Render main fields using helpers for consistency
                    $this->render_text_row('name', __('Plural Name', 'easy-architect'), $item->name, __('The plural label for this post type.', 'easy-architect'));
                    $this->render_text_row('singular_name', __('Singular Name', 'easy-architect'), $item->singular_name, __('The singular label for this post type.', 'easy-architect'));
                    $this->render_textarea_row('description', __('Description', 'easy-architect'), $item->description, __('A short descriptive summary of what the post type is.', 'easy-architect'));
                    $this->render_number_row('menu_position', __('Menu Position', 'easy-architect'), $item->menu_position, __('Position in the WordPress admin menu.', 'easy-architect'));
                    $this->render_text_row_with_dashicon_support('menu_icon', __('Menu Icon', 'easy-architect'), $item->menu_icon, __("Choose a Dashicon or insert the URL to the icon to be used. Pass a base64-encoded SVG using a data URI, which will be colored to match the color scheme — this should begin with 'data:image/svg+xml;base64,'. Pass 'none' to leave div.wp-menu-image empty so an icon can be added via CSS. Defaults to use the posts icon.", 'easy-architect'));
                    $this->render_text_row('rewrite_slug', __('Rewrite Slug', 'easy-architect'), $item->rewrite_slug, __('Custom URL slug for this post type. Leave blank for default (post_type_slug).', 'easy-architect'), $item->post_type_slug);
                    $this->render_supports_multiselect_table_row($item);
                    $this->render_visibility_and_options_table_row($item);
                    $this->render_capabilities_table_row($item);
                    ?>
                </table>
                <p class="submit">
                    <input type="submit" class="button button-primary" value="<?php esc_attr_e('Save Changes', 'easy-architect'); ?>">
                </p>
            </form>
        </div>
        <?php
    }

    /**
     * Render a text input row.
     *
     * @since 1.0.0
     * @param string $name The input name.
     * @param string $label The field label.
     * @param string $value The current value.
     * @param string $desc Description/help text.
     * @param string $placeholder Optional placeholder.
     * @return void
     */
    private function render_text_row($name, $label, $value, $desc = '', $placeholder = ''): void {
        ?>
        <tr>
            <th scope="row"><label for="<?php echo esc_attr($name); ?>"><?php echo esc_html($label); ?></label></th>
            <td>
                <input name="<?php echo esc_attr($name); ?>" id="<?php echo esc_attr($name); ?>" type="text" value="<?php echo esc_attr($value); ?>" class="regular-text" <?php if ($placeholder) echo 'placeholder="' . esc_attr($placeholder) . '"'; ?>>
                <?php if ($desc): ?><p class="description"><?php echo esc_html($desc); ?></p><?php endif; ?>
            </td>
        </tr>
        <?php
    }

    /**
     * Render a text input row with Dashicon picker button support.
     *
     * @param string $name The input name.
     * @param string $label The field label.
     * @param string $value The current value.
     * @param string $desc Description/help text.
     * @param string $placeholder Optional placeholder.
     * @return void
     */
    private function render_text_row_with_dashicon_support($name, $label, $value, $desc = '', $placeholder = ''): void {
        ?>
        <tr>
            <th scope="row"><label for="<?php echo esc_attr($name); ?>"><?php echo esc_html($label); ?></label></th>
            <td>
                <input name="<?php echo esc_attr($name); ?>" id="<?php echo esc_attr($name); ?>" type="text" value="<?php echo esc_attr($value); ?>" class="regular-text" <?php if ($placeholder) echo 'placeholder="' . esc_attr($placeholder) . '"'; ?>>
                <?php
                // Only show the Dashicon picker for the menu_icon field
                if ($name === 'menu_icon' && class_exists('EAAR_Dashicon_Picker')) {
                    EAAR_Dashicon_Picker::render_button('#' . esc_attr($name));
                }
                ?>
                <?php if ($desc): ?><p class="description"><?php echo esc_html($desc); ?></p><?php endif; ?>
            </td>
        </tr>
        <?php
    }

    /**
     * Render a textarea row.
     *
     * @since 1.0.0
     * @param string $name The textarea name.
     * @param string $label The field label.
     * @param string $value The current value.
     * @param string $desc Description/help text.
     * @return void
     */
    private function render_textarea_row($name, $label, $value, $desc = ''): void {

        $value = is_string($value) ? $value : '';

        if (!is_string($value)) {
            $value = '';
        }
        ?>
        <tr>
            <th scope="row"><label for="<?php echo esc_attr($name); ?>"><?php echo esc_html($label); ?></label></th>
            <td>
                <textarea name="<?php echo esc_attr($name); ?>" id="<?php echo esc_attr($name); ?>" rows="5" cols="50" class="large-text"><?php echo esc_textarea($value); ?></textarea>
                <?php if ($desc): ?><p class="description"><?php echo esc_html($desc); ?></p><?php endif; ?>
            </td>
        </tr>
        <?php
    }

    /**
     * Render a number input row.
     *
     * @since 1.0.0
     * @param string $name The input name.
     * @param string $label The field label.
     * @param int|string $value The current value.
     * @param string $desc Description/help text.
     * @return void
     */
    private function render_number_row($name, $label, $value, $desc = ''): void {
        ?>
        <tr>
            <th scope="row"><label for="<?php echo esc_attr($name); ?>"><?php echo esc_html($label); ?></label></th>
            <td>
                <input name="<?php echo esc_attr($name); ?>" id="<?php echo esc_attr($name); ?>" type="number" value="<?php echo esc_attr($value); ?>" class="small-text">
                <?php if ($desc): ?><p class="description"><?php echo esc_html($desc); ?></p><?php endif; ?>
            </td>
        </tr>
        <?php
    }

    /**
     * Render the supports multiselect table row.
     *
     * @param object $item The post type object.
     * @since 1.0.0
     */
    private function render_supports_multiselect_table_row($item): void {
        ?>
        <tr>
            <th scope="row"><label for="supports"><?php esc_html_e('Supports', 'easy-architect'); ?></label></th>
            <td>
                <?php $this->render_supports_multiselect(maybe_unserialize($item->supports)); ?>
                <p class="description"><?php esc_html_e('Select the features supported by this post type.', 'easy-architect'); ?></p>
            </td>
        </tr>
        <?php
    }

    /**
     * Render the visibility and options table row.
     *
     * @param object $item The post type object.
     * @since 1.0.0
     */
    private function render_visibility_and_options_table_row($item): void {
        ?>
        <tr>
            <th scope="row"><label for="visibility"><?php esc_html_e('Visibility & Options', 'easy-architect'); ?></label></th>
            <td>
                <?php $this->render_visibility_and_options($item); ?>
            </td>
        </tr>
        <?php
    }

    /**
     * Render the capabilities table row.
     *
     * @param object $item The post type object.
     * @since 1.0.0
     */
    private function render_capabilities_table_row($item): void {
        ?>
        <tr>
            <th scope="row"><label for="capabilities"><?php esc_html_e('Capabilities', 'easy-architect'); ?></label></th>
            <td>
                <?php $this->render_capabilities(maybe_unserialize($item->capabilities)); ?>
            </td>
        </tr>
        <?php
    }

    /**
     * Render the multiselect dropdown for supported features.
     *
     * @param array $selected_supports The selected supports.
     * @return void
     * @since 1.0.0
     */
    private function render_supports_multiselect($selected_supports): void {
        $available_supports = [
            'title'         => __('Title', 'easy-architect'),
            'editor'        => __('Editor', 'easy-architect'),
            'author'        => __('Author', 'easy-architect'),
            'thumbnail'     => __('Featured Image', 'easy-architect'),
            'excerpt'       => __('Excerpt', 'easy-architect'),
            'trackbacks'    => __('Trackbacks', 'easy-architect'),
            'custom-fields' => __('Custom Fields', 'easy-architect'),
            'comments'      => __('Comments', 'easy-architect'),
            'revisions'     => __('Revisions', 'easy-architect'),
            'page-attributes' => __('Page Attributes', 'easy-architect'),
            'post-formats'  => __('Post Formats', 'easy-architect'),
        ];
        if (!is_array($selected_supports)) {
            $selected_supports = array_map('trim', explode(',', $selected_supports));
        }
        ?>
        <select id="supports" name="supports[]" multiple="multiple" style="min-width:200px;">
            <?php foreach ($available_supports as $support_key => $support_label): ?>
                <option value="<?php echo esc_attr($support_key); ?>" <?php selected(in_array($support_key, $selected_supports)); ?>>
                    <?php echo esc_html($support_label); ?>
                </option>
            <?php endforeach; ?>
        </select>
        <p class="description"><?php esc_html_e('Hold down the Ctrl (Windows) or Command (Mac) button to select multiple options.', 'easy-architect'); ?></p>
        <?php
    }

    /**
     * Render the Capabilities meta box.
     *
     * @param array $capabilities The capabilities array.
     * @return void
     * @since 1.0.0
     */
    private function render_capabilities($capabilities): void {
        if (!is_array($capabilities)) {
            $capabilities = maybe_unserialize($capabilities);
        }
        ?>
        <div class="meta-box-sortables metabox-holder eaar-flex-item">
            <div class="postbox closed">
                <div class="postbox-header">
                    <h2 class="hndle ui-sortable-handle"><?php esc_html_e('Capabilities', 'easy-architect'); ?></h2>
                    <button type="button" class="handlediv" aria-expanded="false">
                        <span class="screen-reader-text"><?php esc_html_e('Toggle panel: Toggle Capabilities', 'easy-architect'); ?></span>
                        <span class="toggle-indicator" aria-hidden="true"></span>
                    </button>
                </div>
                <div class="inside">
                    <?php $this->render_capabilities_table($capabilities); ?>
                </div>
            </div>
        </div>
        <?php
    }

    /**
     * Render the capabilities table inside the Capabilities meta box.
     *
     * @param array $selected_capabilities The selected capabilities.
     * @return void
     * @since 1.0.0
     */
    private function render_capabilities_table($selected_capabilities): void {
        $available_capabilities = [
            'edit_post'           => __('Edit Post', 'easy-architect'),
            'read_post'           => __('Read Post', 'easy-architect'),
            'delete_post'         => __('Delete Post', 'easy-architect'),
            'edit_posts'          => __('Edit Posts', 'easy-architect'),
            'edit_others_posts'   => __('Edit Others\' Posts', 'easy-architect'),
            'delete_posts'        => __('Delete Posts', 'easy-architect'),
            'publish_posts'       => __('Publish Posts', 'easy-architect'),
            'read_private_posts'  => __('Read Private Posts', 'easy-architect'),
            'delete_private_posts'=> __('Delete Private Posts', 'easy-architect'),
            'delete_published_posts' => __('Delete Published Posts', 'easy-architect'),
            'delete_others_posts' => __('Delete Others\' Posts', 'easy-architect'),
            'edit_private_posts'  => __('Edit Private Posts', 'easy-architect'),
            'edit_published_posts'=> __('Edit Published Posts', 'easy-architect'),
            'create_posts'        => __('Create Posts', 'easy-architect'),
        ];
        if (!is_array($selected_capabilities)) {
            $selected_capabilities = maybe_unserialize($selected_capabilities);
        }
        ?>
        <table class="eaar-capabilities-table form-table striped">
            <thead>
                <tr>
                    <th><?php esc_html_e('Capability Key', 'easy-architect'); ?></th>
                    <th><?php esc_html_e('Custom Capability Name', 'easy-architect'); ?></th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($available_capabilities as $cap_key => $cap_label): ?>
                    <tr>
                        <td><?php echo esc_html($cap_label); ?> <code><?php echo esc_html($cap_key); ?></code></td>
                        <td>
                            <input type="text" name="capabilities[<?php echo esc_attr($cap_key); ?>]" value="<?php echo isset($selected_capabilities[$cap_key]) ? esc_attr($selected_capabilities[$cap_key]) : ''; ?>" placeholder="<?php esc_attr_e('Default', 'easy-architect'); ?>" class="regular-text">
                        </td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
        <p class="description"><?php esc_html_e('Leave blank to use the default capability mapping.', 'easy-architect'); ?></p>
        <?php
    }

    /**
     * Render the Visibility & Options meta box.
     *
     * @param object $item The post type object.
     * @return void
     * @since 1.0.0
     */
    private function render_visibility_and_options($item): void {
        ?>
        <div class="meta-box-sortables metabox-holder eaar-flex-item">
            <div class="postbox closed">
                <div class="postbox-header">
                    <h2 class="hndle ui-sortable-handle"><?php esc_html_e('Visibility & Options', 'easy-architect'); ?></h2>
                    <button type="button" class="handlediv" aria-expanded="false">
                        <span class="screen-reader-text"><?php esc_html_e('Toggle panel: Toggle Visibility & Options', 'easy-architect'); ?></span>
                        <span class="toggle-indicator" aria-hidden="true"></span>
                    </button>
                </div>
                <div class="inside">
                    <?php $this->render_visibility_and_options_table($item); ?>
                </div>
            </div>
        </div>
        <?php
    }

    /**
     * Render the table of visibility and option checkboxes.
     *
     * @param object $item The post type object.
     * @return void
     * @since 1.0.0
     */
    private function render_visibility_and_options_table($item): void {
        $fields = [
            'public'               => __('Public', 'easy-architect'),
            'hierarchical'         => __('Hierarchical', 'easy-architect'),
            'exclude_from_search'  => __('Exclude from Search', 'easy-architect'),
            'publicly_queryable'   => __('Publicly Queryable', 'easy-architect'),
            'show_ui'              => __('Show UI', 'easy-architect'),
            'show_in_menu'         => __('Show in Menu', 'easy-architect'),
            'show_in_nav_menus'    => __('Show in Nav Menus', 'easy-architect'),
            'show_in_admin_bar'    => __('Show in Admin Bar', 'easy-architect'),
            'show_in_rest'         => __('Show in REST API', 'easy-architect'),
            'has_archive'          => __('Has Archive', 'easy-architect'),
            'query_var'            => __('Query Var', 'easy-architect'),
            'can_export'           => __('Can Export', 'easy-architect'),
            'delete_with_user'     => __('Delete with User', 'easy-architect'),
        ];
        ?>
        <table class="eaar-visibility-options-table form-table striped">
            <?php
            foreach ($fields as $field => $label) {
                $this->render_checkbox_table_row($field, $label, $item);
            }
            ?>
        </table>
        <?php
    }

    /**
     * Render a single table row with a checkbox for a boolean option.
     *
     * @param string $field The field name.
     * @param string $label The field label.
     * @param object $item The post type object.
     * @return void
     * @since 1.0.0
     */
    private function render_checkbox_table_row($field, $label, $item): void {
        ?>
        <tr>
            <th><label for="<?php echo esc_attr($field); ?>"><?php echo esc_html($label); ?></label></th>
            <td>
                <input type="checkbox" id="<?php echo esc_attr($field); ?>" name="<?php echo esc_attr($field); ?>" value="1" <?php checked($item->$field, 1); ?>>
            </td>
        </tr>
        <?php
    }

    /**
     * Process the form submission for editing a post type.
     *
     * @return void
     * @since 1.0.0
     */
    public function process_form_submit(): void {
        // Unslash all $_POST values at once
        $_POST = array_map('wp_unslash', $_POST);

        if (
            !isset($_POST['action']) ||
            $_POST['action'] !== 'eaar_edit_post_type' ||
            !isset($_POST['post_type_id'])
        ) {
            return;
        }

        if ( ! current_user_can( 'manage_options' ) ) {
            $this->_message = [
                'code' => 'permission_error',
                'message' => __( 'You do not have sufficient permissions to access this page.', 'easy-architect' )                
            ];
            return;
        }

        if (
            !isset($_POST['eaar_wpnonce']) ||
            !wp_verify_nonce(sanitize_text_field($_POST['eaar_wpnonce']), 'eaar_edit_post_type')
        ) {
            $this->_message = [
                'code' => 'nonce_error',
                'message' => __( 'Nonce verification failed. Please try again.', 'easy-architect' )                
            ];
            return;
        }

        $post_type_id = intval($_POST['post_type_id']);

        // Sanitize and collect all fields
        $fields = [
            'name'              => isset($_POST['name']) ? sanitize_text_field($_POST['name']) : '',
            'singular_name'     => isset($_POST['singular_name']) ? sanitize_text_field($_POST['singular_name']) : '',
            'description'       => isset($_POST['description']) ? sanitize_textarea_field($_POST['description']) : '',
            'menu_position'     => isset($_POST['menu_position']) && $_POST['menu_position'] !== '' ? intval($_POST['menu_position']) : null,
            'menu_icon'         => isset($_POST['menu_icon']) ? sanitize_text_field($_POST['menu_icon']) : null,
            'supports' => isset($_POST['supports']) 
                ? maybe_serialize(array_map('sanitize_text_field', (array)$_POST['supports'])) 
                : maybe_serialize(['title']),
            'capabilities' => isset($_POST['capabilities']) 
                ? maybe_serialize(array_filter(array_map('sanitize_text_field', (array)$_POST['capabilities']), function($v) { return $v !== ''; })) 
                : maybe_serialize([]),
        ];

        $rewrite_slug = isset($_POST['rewrite_slug']) ? sanitize_title($_POST['rewrite_slug']) : '';
        $post_type_slug = isset($_POST['post_type_slug']) ? sanitize_key($_POST['post_type_slug']) : '';

        // Validate the rewrite slug using the static helper
        if ($rewrite_slug !== '' && $rewrite_slug !== $post_type_slug) {
            if (!EAAR_Post_Type_Menu::is_post_type_slug_valid($rewrite_slug)) {
                $this->_message = [
                    'code' => 'invalid_rewrite_slug',
                    'message' => __('The rewrite slug is invalid or already in use.', 'easy-architect')                
                ];
                return;
            }
            $fields['rewrite_slug'] = $rewrite_slug;
            $fields['flush_rewrite_rules'] = 1;
        } else {
            $fields['rewrite_slug'] = null;
            $fields['flush_rewrite_rules'] = 0;
        }

        // Checkbox/boolean fields (right column)
        $bool_fields = [
            'public', 'hierarchical', 'exclude_from_search', 'publicly_queryable', 'show_ui',
            'show_in_menu', 'show_in_nav_menus', 'show_in_admin_bar', 'show_in_rest',
            'has_archive', 'query_var', 'can_export', 'delete_with_user'
        ];
        foreach ($bool_fields as $field) {
            $fields[$field] = !empty($_POST[$field]) ? 1 : 0;
        }

        $success = $this->_eaardb->update_post_type($post_type_id, $fields);

        if ($success) {
            $this->_message = [
                'code' => 'update_success',
                'message' => __( 'Settings saved.', 'easy-architect' ),
                'type' => 'success'              
            ];
        } else {
            $this->_message = [
                'code' => 'update_error',
                'message' => __( 'Failed to update Post Type.', 'easy-architect' )                
            ];
        }
    }

    /**
     * Add Message to admin screen
     * 
     * @return void
     */
    function add_message() {
        if (!is_array($this->_message)) {
            return;
        }
        add_settings_error(
            'eaar_post_type_edit',
            $this->_message['code'],
            $this->_message['message'],
            isset($this->_message['type']) ? $this->_message['type'] : 'error'
        );
    }

}