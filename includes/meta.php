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
            'number' => [
                'label'     => esc_html__( 'Number', 'easy-architect' ),
                'meta_type' => 'number',
            ],
            'image' => [
                'label'     => esc_html__( 'Image', 'easy-architect' ),
                'meta_type' => 'integer',
            ],
            'gallery' => [
                'label'     => esc_html__( 'Gallery', 'easy-architect' ),
                'meta_type' => 'array',
            ],
            'datetime' => [
                'label'     => esc_html__( 'Date & Time', 'easy-architect' ),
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
            $meta_args = [
                'object_subtype'    => $field->post_type_slug,
                'type'              => self::get_meta_type_for($field->type),
                'single'            => true,
                'label'             => $field->label,
                'description'       => $field->description,
            ];

            // Handle array types (like gallery arrays) with proper REST schema
            if ($field->type === 'gallery') {
                $meta_args['show_in_rest'] = [
                    'schema' => [
                        'type'  => 'array',
                        'items' => [
                            'type' => 'integer'
                        ]
                    ]
                ];
            } else {
                // For non-array types, simple show_in_rest is fine
                $meta_args['show_in_rest'] = true;
            }

            register_meta('post', $field->meta_key, $meta_args);
        }
    }

    /**
     * Register custom REST API routes for meta management.
     *
     * @param WP_REST_Server $wp_rest_server
     * @return void
     */
    public function rest_api_init($wp_rest_server): void {
        // Route to get meta fields and list of all available meta field types
        register_rest_route('eaar/v1', '/meta-editor-data', [
            'methods'  => WP_REST_Server::READABLE,
            'callback' => function( WP_REST_Request $request ) {
                return [
                    'metaFields'      => $this->_eaardb->get_meta(),
                    'availableTypes'  => EAAR_Meta::get_available_types(),
                ];
            },
            'permission_callback' => function ( WP_REST_Request $request ) {
                return current_user_can( 'edit_posts' );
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
            $response = $this->_eaardb->get_meta();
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
}
