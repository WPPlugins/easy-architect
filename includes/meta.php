<?php
/**
 * EAAR_Meta
 * Handles registration, REST API, and frontend formatting for custom meta fields.
 *
 * @package Easy_Architect
 */

class EAAR_Meta {

    /**
     * All registered meta fields for the site.
     *
     * @var array
     */
    private array $_meta_fields = [];

    /**
     * Database handler instance.
     *
     * @var EAAR_Database
     */
    private EAAR_Database $_eaardb;

    /**
     * Constructor: Sets up hooks and loads the meta menu.
     */
    public function __construct() {
        global $eaardb;
        $this->_eaardb = $eaardb;

        add_action('init', [$this, 'init']);
        add_action('rest_api_init', [$this, 'rest_api_init']);

        // Block-specific render filters for meta formatting
        add_filter('render_block_core/paragraph', [$this, 'format_date_time_block'], 10, 2);
        add_filter('render_block_core/heading', [$this, 'format_date_time_block'], 10, 2);
        add_filter('render_block_core/image', [$this, 'format_dynamic_image'], 10, 2 );
    }

    /**
    * Return array of available custom field types with their labels and meta types.
    *
    * @return array Associative array of type keys to arrays with 'label' and 'meta_type'.
    */
    public static function get_available_types(): array {
        return [
            'text' => [
                'label'     => esc_html__( 'Text', 'easy-architect' ),
                'meta_type' => 'string',
            ],
            'image' => [
                'label'     => esc_html__( 'Image', 'easy-architect' ),
                'meta_type' => 'number',
            ],
            'date' => [
                'label'     => esc_html__( 'Date', 'easy-architect' ),
                'meta_type' => 'string',
            ],
            'time' => [
                'label'     => esc_html__( 'Time', 'easy-architect' ),
                'meta_type' => 'string',
            ],
            'datetime' => [
                'label'     => esc_html__( 'Datetime', 'easy-architect' ),
                'meta_type' => 'string',
            ],
        ];
    }

    /**
     * Get the WordPress meta type for a given custom field type.
     *
     * @param string $type The custom field type key (e.g., 'text', 'image').
     * @return string The corresponding WordPress meta type (e.g., 'string', 'number').
     */
    public static function get_meta_type_for( string $type ): string {
        $types = self::get_available_types();
        return $types[$type]['meta_type'] ?? 'string';
    }

    /**
     * Get the translated label for a given custom field type.
     *
     * @param string $type The custom field type key (e.g., 'text', 'image').
     * @return string The translated label for the type, or ucfirst($type) if not found.
     */
    public static function get_label_for_type( string $type ): string {
        $types = self::get_available_types();
        return $types[$type]['label'] ?? ucfirst($type);
    }

    /**
     * Register all meta fields from the database with register_post_meta.
     *
     * @return void
     */
    public function init(): void {
        $this->_meta_fields = $this->_eaardb->get_meta();

        foreach ($this->_meta_fields as $field) {
            register_meta('post', $field->meta_key, [
                'object_subtype'    => $field->post_type_slug,
                'type'              => self::get_meta_type_for($field->type),
                'single'            => true,
                'show_in_rest'      => true,
                'label'             => $field->label,
                'description'       => $field->description,
            ]);
        }
    }

    /**
     * Register custom REST API routes for meta management.
     *
     * @param WP_REST_Server $wp_rest_server
     * @return void
     */
    public function rest_api_init($wp_rest_server): void {
        // Route to get meta fields for a post type and list of all available meta field types
        register_rest_route('eaar/v1', '/meta-editor-data', [
            'methods'  => WP_REST_Server::READABLE,
            'callback' => function( WP_REST_Request $request ) {
                $post_type_slug = $request->get_param('posttype');
                if (empty($post_type_slug) || $post_type_slug === "undefined") {
                    return new WP_Error(
                        'eaar_invalid_post_type',
                        __('Missing or invalid post type.', 'easy-architect'),
                        [ 'status' => 400 ]
                    );
                }
                return [
                    'metaFields'      => $this->_eaardb->get_meta_by_post_type_slug($post_type_slug),
                    'availableTypes'  => EAAR_Meta::get_available_types(),
                ];
            },
            'permission_callback' => function ( WP_REST_Request $request ) {
                $post_type_slug = $request->get_param('posttype');
                if (empty($post_type_slug) || $post_type_slug === "undefined") {
                    return false;
                }
                $post_type_obj = get_post_type_object( $post_type_slug );
                $cap = $post_type_obj && isset($post_type_obj->cap->edit_posts)
                    ? $post_type_obj->cap->edit_posts
                    : 'edit_' . $post_type_slug . 's';
                return current_user_can( $cap ) || current_user_can( 'manage_options' );
            }
        ]);

        // Route to add a meta field and return updated list
        register_rest_route('eaar/v1', '/smeta', [
            'methods'             => WP_REST_Server::READABLE,
            'callback'            => [$this, 'rest_route_callback_save_meta'],
            'permission_callback' => function () {
                return current_user_can('manage_options');
            }
        ]);

        // Route to update meta order
        register_rest_route('eaar/v1', '/meta-order', [
            'methods'             => WP_REST_Server::EDITABLE,
            'callback'            => [$this, 'rest_route_callback_save_order'],
            'permission_callback' => function () {
                return current_user_can('manage_options');
            }
        ]);
    }

    /**
     * REST API callback: Add a meta field and return updated list.
     * Route: eaar/v1/smeta?type=post&label=Test
     *
     * @param WP_REST_Request $request
     * @return WP_REST_Response
     */
    public function rest_route_callback_save_meta(WP_REST_Request $request): WP_REST_Response {
        $post_type_slug = $request->get_param('posttype');
        $post_type_slug = isset($post_type_slug) && $post_type_slug !== "undefined" ? $post_type_slug : "";

        $label = $request->get_param('label');
        $label = isset($label) && $label !== "undefined" ? $label : "";

        if (empty($label) || empty($post_type_slug)) {
            return rest_ensure_response([]);
        }

        $type = $request->get_param('type');
        $available_types = self::get_available_types();
        if (!isset($available_types[$type])) {
            $type = 'text';
        }

        $label = substr(esc_html($label), 0, 36);
        $post_type_slug = sanitize_key($post_type_slug);

        $meta_key = self::sanitize_key($post_type_slug . ' ' . $label);
        $response = $this->_eaardb->insert_meta($meta_key, $post_type_slug, $label, null, $type);

        if ($response > 0) {
            // Immediately register the new meta field for the block editor
            register_meta('post', $meta_key, [
                'object_subtype'    => $post_type_slug,
                'type'              => self::get_meta_type_for($type),
                'single'            => true,
                'show_in_rest'      => true,
                'label'             => $label,
                'description'       => '',
            ]);

            // Return the updated list of meta fields
            $response = $this->_eaardb->get_meta_by_post_type_slug($post_type_slug);
        }

        return rest_ensure_response($response);
    }

    /**
     * REST API callback: Change Meta Field positions.
     * Route: eaar/v1/meta-order
     *
     * @param WP_REST_Request $request
     * @return WP_REST_Response
     */
    public function rest_route_callback_save_order(WP_REST_Request $request): WP_REST_Response {
        $order = $request->get_param('order'); // array of meta_ids in new order

        if (!is_array($order) || empty($order)) {
            return rest_ensure_response(['success' => false, 'message' => 'Invalid order.']);
        }

        foreach ($order as $position => $meta_id) {
            $this->_eaardb->update_meta_position($meta_id, $position + 1);
        }

        return rest_ensure_response(['success' => true]);
    }

    /**
     * Sanitize a meta key for storage.
     *
     * @param string $key
     * @return string
     */
    public static function sanitize_key($key): string {
        $key = sanitize_title($key);
        $key = str_replace('-', '_', $key);
        $key = preg_replace('|_+|', '_', $key);
        return substr(sanitize_key($key), 0, 36);
    }

    /**
     * Filter: Format dynamic images bound to meta fields of type 'image'.
     * Ensures images inserted via meta binding get full responsive markup.
     *
     * @param string $block_content The rendered block HTML.
     * @param array  $block         The parsed block array.
     * @return string
     */
    public function format_dynamic_image( $block_content, $block ) {
        if (
            $block['blockName'] === 'core/image' &&
            isset( $block['attrs']['metadata']['bindings']['id']['args']['key'] )
        ) {
            $meta_key = $block['attrs']['metadata']['bindings']['id']['args']['key'];
            $id = get_post_meta( get_the_ID(), $meta_key, true );
            if ( ! $id ) {
                return $block_content;
            }

            $size = $block['attrs']['sizeSlug'] ?? 'large';
            $attr = [];

            if ( ! empty( $block['attrs']['alt'] ) ) {
                $attr['alt'] = $block['attrs']['alt'];
            }
            if ( ! empty( $block['attrs']['title'] ) ) {
                $attr['title'] = $block['attrs']['title'];
            }

            // Get the correct image HTML from WP
            $img_html = wp_get_attachment_image( $id, $size, false, $attr );

            // Use WP_HTML_Tag_Processor to merge responsive attributes, preserving custom ones
            $p = new WP_HTML_Tag_Processor( $block_content );
            if ( $p->next_tag( 'img' ) ) {
                // Parse the new image HTML to get the correct responsive attributes
                $new_img = new WP_HTML_Tag_Processor( $img_html );
                $new_img->next_tag( 'img' );

                // Overwrite only the responsive attributes, preserve custom ones
                foreach ( [ 'src', 'srcset', 'sizes', 'width', 'height', 'class', 'alt', 'title' ] as $attr_name ) {
                    $value = $new_img->get_attribute( $attr_name );
                    if ( $value !== null ) {
                        $p->set_attribute( $attr_name, $value );
                    }
                }
                // $p now has the merged <img> tag
                $block_content = $p->get_updated_html();
            }
        }
        return $block_content;
    }

    /**
     * Filter: Format date/time values for frontend block output.
     * Only replaces the raw meta value, preserving all other markup.
     *
     * @param string $block_content The rendered block HTML.
     * @param array  $block         The parsed block array.
     * @return string
     */
    public function format_date_time_block( $block_content, $block ) {
        if (
            isset( $block['attrs']['metadata']['bindings']['content']['args']['key'] )
        ) {
            $meta_key = $block['attrs']['metadata']['bindings']['content']['args']['key'];
            $raw_value = get_post_meta( get_the_ID(), $meta_key, true );
            // Find the meta field type
            $meta_type = null;
            foreach ( $this->_meta_fields as $field ) {
                if ( $field->meta_key === $meta_key ) {
                    $meta_type = $field->type;
                    break;
                }
            }
            if ( $meta_type && $raw_value ) {
                if ( $meta_type === 'date' ) {
                    $format = get_option( 'date_format' );
                } elseif ( $meta_type === 'time' ) {
                    $format = get_option( 'time_format' );
                } elseif ( $meta_type === 'datetime' ) {
                    $format = get_option( 'date_format' ) . ' ' . get_option( 'time_format' );
                } else {
                    return $block_content;
                }
                $timestamp = strtotime( $raw_value );
                $formatted = date_i18n( $format, $timestamp );

                // Replace only the raw value (text) inside the block content
                return str_replace( $raw_value, esc_html( $formatted ), $block_content );
            }
        }
        return $block_content;
    }

}
