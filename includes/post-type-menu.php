<?php
/**
 * Easy Architect - Post Type Menu
 *
 * This class handles the admin menu for managing custom post types.
 *
 * @package Easy_Architect
 */
class EAAR_Post_Type_Menu {

    /**
     * The list table instance for displaying post types.
     *
     * @since 1.0.0
     * @var EAAR_Post_Type_List_Table|null
     */
    private ?EAAR_Post_Type_List_Table $_list_table = null;
    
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
     * Sets up WordPress hooks for admin functionality including menu creation,
     * script enqueuing, and screen options handling.
     *
     * @since 1.0.0
     */
    function __construct() {
        global $eaardb;
        $this->_eaardb = $eaardb;

        add_action( 'init', [$this, 'init'], 9 );
        add_action( 'admin_enqueue_scripts', [$this, 'admin_enqueue_scripts'] );
        add_action( 'admin_menu', [$this, 'admin_menu'] );
        
        add_filter( 'set-screen-option', [$this, 'set_screen_option'], 10, 3);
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
     * Enqueue Admin Scripts
     *
     * Only loads assets when the list table is properly initialized to avoid
     * unnecessary resource loading on unrelated admin pages.
     *
     * @since 1.0.0
     * @param string $hook_suffix The current admin page hook suffix.
     * @return void
     */
    function admin_enqueue_scripts($hook_suffix) {

        // Only enqueue styles if the list table is initialized (prevents loading on unrelated screens)
        if (is_null($this->_list_table)) {
            return;
        }

        wp_enqueue_style(
            'eaar-post-type-menu-style',
            EAAR_PLUGIN_URL . 'admin/css/list-table-extra.css',
            array(),
            EAAR_VERSION
        );
    }

    /**
     * Register admin menu pages.
     *
     * Creates the main settings page under "Settings" in the WordPress admin menu
     * and sets up the page load callback for initialization.
     *
     * @since 1.0.0
     * @return void
     */
    function admin_menu() {
        // Register the main settings page under "Settings"
        $hook_suffix = add_options_page( 
                __('Post Type', 'easy-architect'),
                __('Post Type', 'easy-architect'), 
                'manage_options', 
                'eaar_post_type_menu',
                [$this, 'render']
            );
        // Attach screen options and form processing to this page
        add_action( "load-$hook_suffix", [$this, 'on_load_post_type_menu_page'] );
    }

    /**
     * Handle screen options and form submission
     *
     * @return void
     */
    function on_load_post_type_menu_page() {
        // Handle Error/Success Message and Screen Options
        $this->add_message();
        $this->screen_options();

        // Load and initialize the custom list table for post types
        $this->_list_table = new EAAR_Post_Type_List_Table();
        $this->_list_table->process_actions();        // Only for edit action
        //$this->_list_table->process_bulk_actions(); // Handled by the form submit
    }

    /**
     * Render the post type menu page
     *
     * @return void
     */
    function render() {
        // Prepare items for display in the list table
        $this->_list_table->prepare_items();
        ?>
        <div class="wrap nosubsub">
            <h1 class="wp-heading-inline"><?php esc_html_e('Post Type Settings', 'easy-architect'); ?></h1>
            <hr class="wp-header-end">
            <div id="ajax-response"></div>

            <!-- Search form for post types -->
            <form class="search-form wp-clearfix" method="post">
                <?php
                $this->_list_table->search_box( __( 'Search Post Type', 'easy-architect' ), 'search_id' );
                ?>
            </form>
            <div id="col-container" class="wp-clearfix">
                <div id="col-left">
                    <div class="col-wrap">
                        <div class="form-wrap">
                            <h2><?php esc_html_e('Add Post Type', 'easy-architect'); ?></h2>
                            <form id ="addposttype" method="post" class="validate">
                                <input type="hidden" name="eaar_action" value="add_post_type">
                                <?php
                                wp_nonce_field('eaar_add_post_type', 'eaar_wpnonce');
                                ?>
                                <div class="form-field form-required post-type-name-wrap">
                                    <label for="post-type-name"><?php esc_html_e('Name (Plural)', 'easy-architect'); ?></label>
                                    <input name="post-type-name" id="post-type-name" type="text" value size="36" aria-required="true" aria-describedby="name-description" required>
                                    <p id="name-description"><?php esc_html_e('The name is how it appears on your site.', 'easy-architect'); ?></p>
                                </div>
                                <div class="form-field form-required post-type-singular-name-wrap">
                                    <label for="post-type-singular-name"><?php esc_html_e('Singular Name', 'easy-architect'); ?></label>
                                    <input name="post-type-singular-name" id="post-type-singular-name" type="text" size="36" aria-required="true" aria-describedby="singular-name-description" required>
                                    <p id="singular-name-description"><?php esc_html_e('The singular-name.', 'easy-architect'); ?></p>
                                </div>
                                <div class="form-field post-type-menu-icon-wrap">
                                    <label for="post-type-menu-icon"><?php esc_html_e('Menu Icon', 'easy-architect'); ?></label>
                                    <input name="post-type-menu-icon" id="post-type-menu-icon" type="text" value size="36" aria-required="true" aria-describedby="menu-icon-description">
                                    <?php EAAR_Dashicon_Picker::render_button('#post-type-menu-icon'); ?>
                                    <p id="menu-icon-description"><?php esc_html_e("Choose a Dashicon or insert the URL to the icon to be used. Pass a base64-encoded SVG using a data URI, which will be colored to match the color scheme — this should begin with 'data:image/svg+xml;base64,'. Pass 'none' to leave div.wp-menu-image empty so an icon can be added via CSS. Defaults to use the posts icon.", 'easy-architect'); ?></p>
                                </div>
                                <div class="form-field post-type-description-wrap">
                                    <label for="post-type-description"><?php esc_html_e('Description', 'easy-architect'); ?></label>
                                    <textarea name="post-type-description" id="post-type-description" rows="5" cols="40" aria-describedby="description-description"></textarea>
                                    <p id="description-description"><?php esc_html_e('The description is not prominent by default; however, some themes may show it.', 'easy-architect'); ?></p>
                                </div>
                                <p class="submit">
                                    <input type="submit" name="submit" id="submit" class="button button-primary" value="<?php esc_attr_e('Add Post Type', 'easy-architect'); ?>">
                                    <span class="spinner"></span>
                                </p>
                            </form>
                        </div>
                    </div>
                </div>
                <div id="col-right">
                    <div class="col-wrap">
                        <form id="posts-filter" method="post">
                            <?php
                            // Display the list table of registered post types
                            $this->_list_table->display();
                            ?>
                        </form>
                        <div class="form-wrap edit-post-type-notes">
                             <p><?php esc_html_e('Deleting a custom post type will ask you whether to keep or remove the associated user data.', 'easy-architect'); ?></p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="clear"></div>
        </div>
        <?php
    }

    /**
     * Process the form submission for adding a new post type.
     * This function validates the input, checks permissions, and inserts the new post type into the database.
     *
     * @return integer
     */
    function process_form_submit() {
        // Unslash all $_POST values at once
        $_POST = array_map('wp_unslash', $_POST);

        // Only process if the correct action is set
        if ( ! isset($_POST['eaar_action']) || $_POST['eaar_action'] !== 'add_post_type' ) {
            return;
        }

        // Permission check
        if ( ! current_user_can( 'manage_options' ) ) {
            $this->_message = [
                'code' => 'permission_error',
                'message' => __( 'You do not have sufficient permissions to access this page.', 'easy-architect' )                
            ];
            return;
        }

        // Nonce check for security
        if ( ! ( isset($_POST[ 'eaar_wpnonce' ]) && wp_verify_nonce( sanitize_text_field( $_POST[ 'eaar_wpnonce' ] ), 'eaar_add_post_type' ) ) ) {
            $this->_message = [
                'code' => 'nonce_error',
                'message' => __( 'Nonce verification failed. Please try again.', 'easy-architect' )                
            ];
            return;
        }

        // Validate required fields
        $name = isset( $_POST[ 'post-type-name' ]) ? sanitize_text_field( $_POST[ 'post-type-name' ] ) : '';
        if (empty($name) || strlen($name) > 20) {
            $this->_message = [
                'code' => 'name_error',
                'message' => __( 'Post Type Name is required. (Max: 20 Chars)', 'easy-architect' )                
            ];
            return;
        }

        $singular_name = isset( $_POST[ 'post-type-singular-name' ] ) ? sanitize_text_field( $_POST[ 'post-type-singular-name' ] ) : '';
        if (empty($singular_name) || strlen($singular_name) > 20) {
            $this->_message = [
                'code' => 'singular_name_error',
                'message' => __( 'Post Type Singular Name is required. (Max: 20 Chars)', 'easy-architect' )                
            ];
            return;
        }

        // Generate and validate the post type slug
        $post_type_slug = $this->get_post_type_slug($singular_name);
        if ($post_type_slug === false) {
             $this->_message = [
                'code' => 'slug_error',
                'message' => __( 'Invalid Post Type.', 'easy-architect' )                
            ];
            return;
        }

        $description = !empty( $_POST[ 'post-type-description' ]) ? sanitize_textarea_field( $_POST[ 'post-type-description' ] ) : null;
        $menu_icon = !empty( $_POST[ 'post-type-menu-icon' ]) ? sanitize_text_field( $_POST[ 'post-type-menu-icon' ] ) : null;

        // Insert the new post type into the database
        $response = $this->_eaardb->insert_post_type(
            $post_type_slug,
            $name,
            $singular_name,
            $description,
            $menu_icon
        );

        if (is_numeric($response)) {
            $this->_message = [
                'code' => 'insert_success',
                'message' => __( 'Post Type added.', 'easy-architect' ),
                'type' => 'success'              
            ];
        } else {
            $this->_message = [
                'code' => 'insert_error',
                'message' => __( 'Failed to insert Post Type.', 'easy-architect' )                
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
            'eaar_post_type',
            $this->_message['code'],
            $this->_message['message'],
            isset($this->_message['type']) ? $this->_message['type'] : 'error'
        );
    }

    /**
     * Add Screen Options
     *
     * @return void
     */
    function screen_options() {
        $args = array(
            'label' => __('Number of items per page:', 'easy-architect'),
            'default' => 20,
            'option' =>  'eaar_post_types_per_page'
        );
        add_screen_option( 'per_page', $args );
    }

    /**
     * This Filter is needed to save screen option values
     *
     * @param [type] $status
     * @param [type] $option
     * @param [type] $value
     * @return mixed
     */
    function set_screen_option($status, $option, $value) {
        // Only handle our custom screen option
        if ($option === 'eaar_post_types_per_page') {
            return $value;
        }
        return $status;
    }

    /**
     * Generate and validate a post type slug from the singular name.
     *
     * @param string $singular_name
     * @return string|false The sanitized post type slug if valid, or false if invalid.
     */
    function get_post_type_slug($singular_name) {
        $post_type_slug = sanitize_key($singular_name);

        if (!self::is_post_type_slug_valid($post_type_slug)) {
            return false;
        }

        return $post_type_slug;
    }

    /**
     * Check if a post type slug is valid and not reserved or already registered.
     *
     * @param string $slug
     * @return bool
     */
    public static function is_post_type_slug_valid($slug) {
        // Slug must not be empty and must be <= 20 chars
        if (empty($slug) || strlen($slug) > 20) {
            return false;
        }

        // Check against registered post types and reserved slugs
        $registered_post_types = get_post_types([], 'names');
        $reserved = [
            'post', 'page', 'attachment', 'revision', 'nav_menu_item',
            'custom_css', 'customize_changeset', 'oembed_cache', 'user_request',
            'wp_block', 'wp_template', 'wp_template_part', 'wp_navigation', 'wp_area'
        ];

        if (in_array($slug, $registered_post_types, true) || in_array($slug, $reserved, true)) {
            return false;
        }

        return true;
    }

}
