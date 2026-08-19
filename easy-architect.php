<?php
/**
 * Plugin Name:       Easy Architect
 * Description:       Visually build custom post types, meta fields, and dynamic templates—no code. Extended blocks for icons, galleries, embeds, and dynamic content.
 * Version:           1.2.6
 * Requires at least: 6.8
 * Requires PHP:      7.4
 * Author:            Jürgen Müller
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       easy-architect
 *
 * @package Easy_Architect
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

define('EAAR_VERSION', '1.2.6');
define('EAAR_DB_VERSION', '1.2.6');
define('EAAR_PLUGIN_URL', plugin_dir_url(__FILE__));
define('EAAR_PLUGIN_DIR', plugin_dir_path(__FILE__));

class Easy_Architect {

    /**
     * Database instance for plugin operations.
     *
     * @since 1.0.0
     * @var EAAR_Database
     */
    private EAAR_Database $_eaardb;

    /**
     * Constructor: Sets up hooks, loads dependencies, and initializes plugin.
     *
     * Registers all WordPress hooks, loads required files, and initializes
     * the database and core plugin classes.
     *
     * @since 1.0.0
     */
    function __construct() {
        add_action( 'init', [$this, 'init'] );
        add_action( 'plugins_loaded', [$this, 'check_database_update'] );
        add_action( 'wp_enqueue_scripts', [$this, 'enqueue_scripts'] );
        add_action( 'admin_enqueue_scripts', [$this, 'admin_enqueue_scripts'] );
        add_filter( 'plugin_action_links_' . plugin_basename(__FILE__), [$this, 'plugin_action_links'] );
        register_activation_hook( __FILE__, [$this, 'activation'] );

        // Load ALL required files in one place
        $this->load_dependencies();
        
        // Initialize database and core classes
        $this->init_classes();
    }

    /**
     * Load all plugin dependencies
     *
     * Requires all necessary PHP files for the plugin to function.
     * Loads core classes first, then frontend functionality, and finally
     * admin-only functionality when in admin context.
     *
     * @since 1.0.0
     * @return void
     */
    private function load_dependencies() {
        // Core class
        require_once EAAR_PLUGIN_DIR . 'includes/database.php';
        
        // Helper functions (static methods only)
        require_once EAAR_PLUGIN_DIR . 'includes/helpers.php';

        // Frontend functionality
        require_once EAAR_PLUGIN_DIR . 'includes/meta.php';
        require_once EAAR_PLUGIN_DIR . 'includes/post-type.php';
        require_once EAAR_PLUGIN_DIR . 'includes/unpublish.php';

        // Frontend and Editor REST for Easy Icon Rating
        require_once EAAR_PLUGIN_DIR. 'includes/easy-icon.php';

        // Frontend because REST API for media image object-position
        require_once EAAR_PLUGIN_DIR . 'includes/media-modal-object-position.php';

        // Frontend for lightbox
        require_once EAAR_PLUGIN_DIR . 'includes/easy-lightbox.php';

        // Frontend for Easy Form
        require_once EAAR_PLUGIN_DIR . 'includes/easy-form.php';

        // Frontend visibility helpers (server-side classes for dynamic blocks)
        require_once EAAR_PLUGIN_DIR . 'includes/visibility.php';
        
        // Admin functionality
        if (is_admin()) {
            require_once EAAR_PLUGIN_DIR . 'includes/dashicon-picker.php';
            require_once EAAR_PLUGIN_DIR . 'includes/delete-confirmation.php';
            require_once EAAR_PLUGIN_DIR . 'includes/meta-list-table.php';
            require_once EAAR_PLUGIN_DIR . 'includes/meta-menu.php';
            require_once EAAR_PLUGIN_DIR . 'includes/post-type-list-table.php';
            require_once EAAR_PLUGIN_DIR . 'includes/post-type-menu.php';
            require_once EAAR_PLUGIN_DIR . 'includes/post-type-edit-menu.php';
        }
    }

    /**
     * Initialize all plugin classes
     *
     * Creates instances of all required classes in the proper order.
     * Database is initialized first, followed by frontend classes,
     * and finally admin classes when in admin context.
     *
     * @since 1.0.0
     * @return void
     */
    private function init_classes() {
        // Initialize database first
        global $eaardb;
        $eaardb = new EAAR_Database();
        $this->_eaardb = $eaardb; // Store in a class property for later use

        // Frontend classes
        new EAAR_Meta();
        new EAAR_Post_Type();
        new EAAR_Unpublish();
        new EAAR_Easy_Icon();
        new EAAR_Media_Modal_Object_Position();
        new EAAR_Easy_Lightbox();
        new EAAR_Easy_Form();
        new EAAR_Visibility();
        
        // Admin classes (only in admin)
        if (is_admin()) {
            new EAAR_Meta_Menu();
            new EAAR_Post_Type_Menu();
            new EAAR_Post_Type_Edit_Menu();
            new EAAR_Dashicon_Picker();
            new EAAR_Delete_Confirmation();
        }
    }

    /**
     * Plugin initialization: Register blocks and other setup.
     *
     * Called during WordPress 'init' action. Handles block registration
     * and other initialization tasks that need to happen after WordPress
     * is fully loaded.
     *
     * @since 1.0.0
     * @return void
     */
    function init() {
        $this->register_blocks();
    }

    /**
     * Register custom blocks for the plugin.
     *
     * Uses the most appropriate block registration function available
     * in the current WordPress version, with fallbacks for older versions.
     *
     * @since 1.0.0
     * @return void
     */
    function register_blocks() {
        // Prefer new block registration functions if available
        if ( function_exists( 'wp_register_block_types_from_metadata_collection' ) ) {
            wp_register_block_types_from_metadata_collection( __DIR__ . '/build', __DIR__ . '/build/blocks-manifest.php' );
            return;
        }
        if ( function_exists( 'wp_register_block_metadata_collection' ) ) {
            wp_register_block_metadata_collection( __DIR__ . '/build', __DIR__ . '/build/blocks-manifest.php' );
        }
        // Fallback for older WordPress versions
        $manifest_data = require __DIR__ . '/build/blocks-manifest.php';
        foreach ( array_keys( $manifest_data ) as $block_type ) {
            register_block_type( __DIR__ . "/build/{$block_type}" );
        }
    }

    /**
     * Enqueue frontend styles for meta fields.
     *
     * Loads CSS styles needed for displaying custom meta fields
     * on the frontend of the website.
     *
     * @since 1.0.0
     * @return void
     */
    function enqueue_scripts() {
        wp_enqueue_style(
            'eaar-meta-style',
            EAAR_PLUGIN_URL . 'build/meta/style-index.css',
            array(),
            EAAR_VERSION
        );
    }

    function admin_enqueue_scripts() {
        $global_styles_css = wp_get_global_stylesheet(['styles']);
        $default_font_slug = null;
        
        // Look for body font-family declaration
        if (preg_match('/body\s*{[^}]*font-family:\s*var\(--wp--preset--font-family--([^)]+)\)/i', $global_styles_css, $matches)) {
            $default_font_slug = $matches[1];
        }

        wp_localize_script(
            'easy-architect-easy-glyph-editor-script',
            'EAAR_GLYPH_LOCALIZE',
            [
                'templateDirectoryUri' => get_template_directory_uri(),
                'defaultFontSlug' => $default_font_slug, // This should be 'manrope'
            ]
        );
    }

    /**
     * Check if database needs to be updated.
     * 
     * Runs on every admin page load to check if schema updates are needed.
     *
     * @since 1.2.4
     * @return void
     */
    function check_database_update() {
        $current_db_version = get_option('eaar_db_version', '0');
        
        if (version_compare($current_db_version, EAAR_DB_VERSION, '<')) {
            $this->_eaardb->create_database_tables();
            update_option('eaar_db_version', EAAR_DB_VERSION);
        }
    }

    /**
     * Plugin activation hook: Create database tables and register uninstall hook.
     *
     * Called when the plugin is activated. Creates necessary database tables
     * and registers the uninstall hook for cleanup.
     *
     * @since 1.0.0
     * @return void
     */
    function activation() {
        $this->_eaardb->create_database_tables();
        update_option('eaar_db_version', EAAR_DB_VERSION);
        register_uninstall_hook(__FILE__, array('Easy_Architect', 'uninstall'));
    }

    /**
     * Plugin uninstall hook: Remove database tables.
     *
     * Called when the plugin is uninstalled. Removes all database tables
     * and cleans up any plugin data.
     *
     * @since 1.0.0
     * @return void
     */
    public static function uninstall() {
        global $eaardb;
        
        // Initialize database if not already done
        if (!$eaardb) {
            require_once EAAR_PLUGIN_DIR . 'includes/database.php';
            $eaardb = new EAAR_Database();
        }
        
        $eaardb->drop_database_tables();
        delete_option('eaar_db_version');
    }

    /**
     * Add a "Settings" link to the plugin actions on the Plugins page.
     *
     * Adds a convenient "Settings" link to the plugin's row on the
     * WordPress Plugins page for easy access to configuration.
     *
     * @since 1.0.0
     * @param array $links Existing plugin action links.
     * @return array Modified plugin action links.
     */
    function plugin_action_links($links) {
        $settings_url = admin_url('options-general.php?page=eaar_post_type_menu');
        $settings_link = '<a href="' . esc_url($settings_url) . '">' . esc_html__('Settings', 'easy-architect') . '</a>';
        array_unshift($links, $settings_link);
        return $links;
    }
}

new Easy_Architect();


