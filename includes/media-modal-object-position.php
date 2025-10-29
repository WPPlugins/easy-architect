<?php
/**
 * EAAR_Media_Modal_Object_Position
 * Adds css object-position to each image individually.
 *
 * @package Easy_Architect
 */

class EAAR_Media_Modal_Object_Position {
    /**
     * Constructor.
     *
     * Sets up action hooks for meta registration, admin script enqueuing,
     * and media modal field integration.
     *
     * @since 1.1.4
     */
    public function __construct() {
        add_action( 'init', [$this, 'init'] );
        add_action( 'admin_enqueue_scripts', [$this, 'admin_enqueue_scripts'] );
        add_filter( 'attachment_fields_to_edit', [$this, 'attachment_fields_to_edit'], 10, 2 );
        add_filter( 'attachment_fields_to_save', [$this, 'attachment_fields_to_save'], 10, 2 );
    }

    /**
     * Register the 'eaar_object_position' meta field for media attachments.
     *
     * This function registers a custom meta field for WordPress attachments (media library items)
     * to store the object-position value for images. The field is exposed in the REST API,
     * allowing it to be accessed and updated via Gutenberg blocks, custom JS, or other REST consumers.
     *
     * - Meta key: 'eaar_object_position'
     * - Post type: 'attachment'
     * - Type: string
     * - Single: true
     * - REST API: exposed as 'meta.eaar_object_position' on the attachment object
     * - Capability: editable by users with 'edit_posts'
     *
     * @since 1.1.4
     * @return void
     */
    public function init() {
        register_post_meta( 'attachment', 'eaar_object_position', array(
            'show_in_rest' => true, // Expose in REST API
            'single'       => true,
            'type'         => 'string',
            'auth_callback' => function() {
                return current_user_can( 'edit_posts' );
            },
        ));
    }

    /**
     * Enqueue the admin JS for the draggable object-position UI in the media modal.
     *
     * @since 1.1.4
     * @return void
     */
    public function admin_enqueue_scripts() {
        wp_enqueue_script(
            'eaar-media-modal',
            EAAR_PLUGIN_URL . 'admin/js/media-modal-object-position.js',
            array(),
            EAAR_VERSION,
            true
        );
    }

    /**
     * Add the object position field to the media modal (Attachment Details).
     *
     * Renders a draggable UI overlay on the image preview, allowing users to set
     * the CSS object-position visually. Also includes a reset button and a readout.
     *
     * @param array   $form_fields Existing fields.
     * @param WP_Post $post        Attachment post object.
     * @return array  Modified fields.
     */
    public function attachment_fields_to_edit( $form_fields, $post ) {
        $value = get_post_meta( $post->ID, 'eaar_object_position', true );

        // Default to center if not set or invalid
        $x = '50';
        $y = '50';
        if ( preg_match( '/([\d.]+)%\s+([\d.]+)%/', $value, $m ) ) {
            $x = $m[1];
            $y = $m[2];
        }

        // Get image preview for draggable UI
        $preview = wp_get_attachment_image_src( $post->ID, 'medium' );
        if (!$preview) {
            return;
        }
        $src = $preview ? esc_url( $preview[0] ) : '';

        $form_fields['eaar_object_position'] = [
            'label' => __( 'Object Position', 'easy-architect' ),
            'input' => 'html',
            'html'  => "
                <div class='eaar-object-position-field' data-attachment='{$post->ID}' style='position:relative;'>
                    <img src='{$src}' alt='' draggable='false' style='width:100%; display:block; user-select:none; pointer-events:none;' />
                    <div class='eaar-crosshair' 
                        style='position:absolute;
                                top:{$y}%;
                                left:{$x}%;
                                width:36px;
                                height:36px;
                                background:rgba(0,0,0,0.5);
                                border:1px solid #fff;
                                border-radius:50%;
                                transform:translate(-50%,-50%);
                                cursor:grab;'></div>
                    <input type='hidden' 
                        id='attachments-{$post->ID}-eaar_object_position' 
                        name='attachments[{$post->ID}][eaar_object_position]' 
                        value='" . esc_attr( $value ) . "' />
                </div>
                <div class='eaar-readout-wrap' style='display:flex;align-items:center;gap:8px;margin:4px 0;'>
                    <span class='eaar-position-readout' style='font-size:12px;color:#555;flex:1;'>
                        " . ( $value ? esc_html( $value ) : '50% 50%' ) . "
                    </span>
                    <button type='button' class='button eaar-reset-btn' style='font-size:11px;padding:2px 6px;'>
                        " . __( 'Reset', 'easy-architect' ) . "
                    </button>
                </div>
                <p class='description'>" . __( 'Drag the circle to set CSS object-position, or reset to center.', 'easy-architect' ) . "</p>
            ",
        ];

        return $form_fields;
    }

    /**
     * Save the object position field from the media modal.
     *
     * Updates the 'eaar_object_position' meta value when the attachment is saved.
     *
     * @param array   $post       Attachment post data.
     * @param array   $attachment Attachment fields from the form.
     * @return array  Modified post data.
     */
    public function attachment_fields_to_save( $post, $attachment ) {
        if ( isset( $attachment['eaar_object_position'] ) ) {
            update_post_meta(
                $post['ID'],
                'eaar_object_position',
                sanitize_text_field( $attachment['eaar_object_position'] )
            );
        }
        return $post;
    }
}
