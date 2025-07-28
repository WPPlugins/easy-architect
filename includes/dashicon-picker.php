<?php
/**
 * EAAR_Dashicon_Picker
 * Handles the Dashicon picker UI and asset loading for the plugin.
 *
 * @package Easy_Architect
 */

class EAAR_Dashicon_Picker {
    /**
     * Constructor.
     *
     * Sets up action hooks for admin script enqueuing.
     *
     * @since 1.0.0
     */
    public function __construct() {
        add_action( 'admin_enqueue_scripts', ['EAAR_Dashicon_Picker', 'enqueue_assets'] );
    }

    /**
     * Enqueue scripts and styles for the picker, and localize the icon list.
     *
     * Loads required CSS and JavaScript files for the Dashicon picker functionality.
     * Also localizes the available Dashicons list for use in JavaScript.
     *
     * @since 1.0.0
     * @return void
     */
    public static function enqueue_assets(): void {
        wp_enqueue_style('dashicons');
        wp_enqueue_style('eaar-dashicon-picker', EAAR_PLUGIN_URL . 'admin/css/dashicon-picker.css', [], EAAR_VERSION );
        wp_enqueue_script('eaar-dashicon-picker', EAAR_PLUGIN_URL . 'admin/js/dashicon-picker.js', [], EAAR_VERSION, true );

        // Localize the Dashicons list for JS
        wp_localize_script(
            'eaar-dashicon-picker',
            'EAAR_DASHICONS_LIST',
            self::get_dashicons_list()
        );
    }

    /**
     * Get all Dashicon class names from WordPress core.
     *
     * Returns a comprehensive list of available Dashicon CSS classes
     * that can be used for post type menu icons.
     *
     * @since 1.0.0
     * @return array Array of Dashicon CSS class names.
     */
    public static function get_dashicons_list(): array {
        return [
            'dashicons-menu',
            'dashicons-admin-site',
            'dashicons-dashboard',
            'dashicons-admin-post',
            'dashicons-admin-media',
            'dashicons-admin-links',
            'dashicons-admin-page',
            'dashicons-admin-comments',
            'dashicons-admin-appearance',
            'dashicons-admin-plugins',
            'dashicons-admin-users',
            'dashicons-admin-tools',
            'dashicons-admin-settings',
            'dashicons-admin-network',
            'dashicons-admin-home',
            'dashicons-admin-generic',
            'dashicons-admin-collapse',
            'dashicons-filter',
            'dashicons-admin-customizer',
            'dashicons-admin-multisite',
            'dashicons-welcome-write-blog',
            'dashicons-welcome-add-page',
            'dashicons-welcome-view-site',
            'dashicons-welcome-widgets-menus',
            'dashicons-welcome-comments',
            'dashicons-welcome-learn-more',
            'dashicons-format-aside',
            'dashicons-format-image',
            'dashicons-format-gallery',
            'dashicons-format-video',
            'dashicons-format-status',
            'dashicons-format-quote',
            'dashicons-format-chat',
            'dashicons-format-audio',
            'dashicons-camera',
            'dashicons-images-alt',
            'dashicons-images-alt2',
            'dashicons-video-alt',
            'dashicons-video-alt2',
            'dashicons-video-alt3',
            'dashicons-media-archive',
            'dashicons-media-audio',
            'dashicons-media-code',
            'dashicons-media-default',
            'dashicons-media-document',
            'dashicons-media-interactive',
            'dashicons-media-spreadsheet',
            'dashicons-media-text',
            'dashicons-media-video',
            'dashicons-playlist-audio',
            'dashicons-playlist-video',
            'dashicons-controls-play',
            'dashicons-controls-pause',
            'dashicons-controls-forward',
            'dashicons-controls-skipforward',
            'dashicons-controls-back',
            'dashicons-controls-skipback',
            'dashicons-controls-repeat',
            'dashicons-controls-volumeon',
            'dashicons-controls-volumeoff',
            'dashicons-image-crop',
            'dashicons-image-rotate',
            'dashicons-image-rotate-left',
            'dashicons-image-rotate-right',
            'dashicons-image-flip-vertical',
            'dashicons-image-flip-horizontal',
            'dashicons-undo',
            'dashicons-redo',
            'dashicons-editor-bold',
            'dashicons-editor-italic',
            'dashicons-editor-ul',
            'dashicons-editor-ol',
            'dashicons-editor-quote',
            'dashicons-editor-alignleft',
            'dashicons-editor-aligncenter',
            'dashicons-editor-alignright',
            'dashicons-editor-insertmore',
            'dashicons-editor-spellcheck',
            'dashicons-editor-expand',
            'dashicons-editor-contract',
            'dashicons-editor-kitchensink',
            'dashicons-editor-underline',
            'dashicons-editor-justify',
            'dashicons-editor-textcolor',
            'dashicons-editor-paste-word',
            'dashicons-editor-paste-text',
            'dashicons-editor-removeformatting',
            'dashicons-editor-video',
            'dashicons-editor-customchar',
            'dashicons-editor-outdent',
            'dashicons-editor-indent',
            'dashicons-editor-help',
            'dashicons-editor-strikethrough',
            'dashicons-editor-unlink',
            'dashicons-editor-rtl',
            'dashicons-editor-break',
            'dashicons-editor-code',
            'dashicons-editor-paragraph',
            'dashicons-align-left',
            'dashicons-align-right',
            'dashicons-align-center',
            'dashicons-align-none',
            'dashicons-lock',
            'dashicons-unlock',
            'dashicons-calendar',
            'dashicons-calendar-alt',
            'dashicons-visibility',
            'dashicons-hidden',
            'dashicons-post-status',
            'dashicons-edit',
            'dashicons-trash',
            'dashicons-sticky',
            'dashicons-external',
            'dashicons-arrow-up',
            'dashicons-arrow-down',
            'dashicons-arrow-left',
            'dashicons-arrow-right',
            'dashicons-arrow-up-alt',
            'dashicons-arrow-down-alt',
            'dashicons-arrow-left-alt',
            'dashicons-arrow-right-alt',
            'dashicons-arrow-up-alt2',
            'dashicons-arrow-down-alt2',
            'dashicons-arrow-left-alt2',
            'dashicons-arrow-right-alt2',
            'dashicons-sort',
            'dashicons-leftright',
            'dashicons-randomize',
            'dashicons-list-view',
            'dashicons-excerpt-view',
            'dashicons-grid-view',
            'dashicons-move',
            'dashicons-share',
            'dashicons-share-alt',
            'dashicons-share-alt2',
            'dashicons-twitter',
            'dashicons-rss',
            'dashicons-email',
            'dashicons-email-alt',
            'dashicons-facebook',
            'dashicons-facebook-alt',
            'dashicons-googleplus',
            'dashicons-networking',
            'dashicons-hammer',
            'dashicons-art',
            'dashicons-migrate',
            'dashicons-performance',
            'dashicons-universal-access',
            'dashicons-universal-access-alt',
            'dashicons-tickets',
            'dashicons-nametag',
            'dashicons-clipboard',
            'dashicons-heart',
            'dashicons-megaphone',
            'dashicons-schedule',
            'dashicons-wordpress',
            'dashicons-wordpress-alt',
            'dashicons-pressthis',
            'dashicons-update',
            'dashicons-update-alt',
            'dashicons-screenoptions',
            'dashicons-info',
            'dashicons-cart',
            'dashicons-feedback',
            'dashicons-cloud',
            'dashicons-translation',
            'dashicons-tag',
            'dashicons-category',
            'dashicons-archive',
            'dashicons-tagcloud',
            'dashicons-text',
            'dashicons-yes',
            'dashicons-no',
            'dashicons-no-alt',
            'dashicons-plus',
            'dashicons-plus-alt',
            'dashicons-plus-alt2',
            'dashicons-minus',
            'dashicons-dismiss',
            'dashicons-marker',
            'dashicons-star-filled',
            'dashicons-star-half',
            'dashicons-star-empty',
            'dashicons-flag',
            'dashicons-warning',
            'dashicons-location',
            'dashicons-location-alt',
            'dashicons-vault',
            'dashicons-shield',
            'dashicons-shield-alt',
            'dashicons-sos',
            'dashicons-search',
            'dashicons-slides',
            'dashicons-analytics',
            'dashicons-chart-pie',
            'dashicons-chart-bar',
            'dashicons-chart-line',
            'dashicons-chart-area',
            'dashicons-groups',
            'dashicons-businessman',
            'dashicons-id',
            'dashicons-id-alt',
            'dashicons-products',
            'dashicons-awards',
            'dashicons-forms',
            'dashicons-testimonial',
            'dashicons-portfolio',
            'dashicons-book',
            'dashicons-book-alt',
            'dashicons-download',
            'dashicons-upload',
            'dashicons-backup',
            'dashicons-clock',
            'dashicons-lightbulb',
            'dashicons-microphone',
            'dashicons-desktop',
            'dashicons-laptop',
            'dashicons-tablet',
            'dashicons-smartphone',
            'dashicons-phone',
            'dashicons-index-card',
            'dashicons-carrot',
            'dashicons-building',
            'dashicons-store',
            'dashicons-album',
            'dashicons-palmtree',
            'dashicons-tickets-alt',
            'dashicons-money',
            'dashicons-smiley',
            'dashicons-thumbs-up',
            'dashicons-thumbs-down',
            'dashicons-layout',
            'dashicons-paperclip',
            'dashicons-admin-site-alt',
            'dashicons-admin-site-alt2',
            'dashicons-admin-site-alt3',
            'dashicons-database',
            'dashicons-drumstick',
            'dashicons-food',
            'dashicons-pets',
        ];
    }

    /**
     * Render the Dashicon picker button and modal interface.
     *
     * Outputs the HTML for the Dashicon picker button and modal that works
     * with the JavaScript to allow users to select Dashicons for post type menu icons.
     *
     * @since 1.0.0
     * @param string $input_selector The CSS selector for the target input field. Default '#post-type-menu-icon'.
     * @return void
     */
    public static function render_button(string $input_selector = '#post-type-menu-icon'): void {
        ?>
        <button type="button" class="button dashicon-picker-trigger" data-input-selector="<?php echo esc_attr($input_selector); ?>">
            <?php esc_html_e('Choose Dashicon', 'easy-architect'); ?>
        </button>
        <div class="dashicon-picker-modal" style="display:none;">
            <div class="dashicon-picker-content">
                <div class="dashicon-picker-list"></div>
            </div>
        </div>
        <?php
    }
}