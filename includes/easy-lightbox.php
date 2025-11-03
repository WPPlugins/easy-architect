<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}
/**
 * EAAR_Easy_Lightbox
 * Adds a global optional lightbox for images.
 *
 * @package Easy_Architect
 */
class EAAR_Easy_Lightbox {

	function __construct() {
		add_action( 'wp_enqueue_scripts', [$this, 'enqueue_scripts'] );
	}

	/**
     * Enqueue frontend javascript/styles for lightbox.
     *
     * Loads Javascript and Styles needed for the lightbox effect
     * on the frontend of the website.
     *
     * @since 1.1.4
     * @return void
     */
    function enqueue_scripts() {
		wp_enqueue_script( 
			'eaar-easy-lightbox-script', 
			EAAR_PLUGIN_URL . 'public/js/lightbox.js',
			[],
			EAAR_VERSION,
			true
		);
        wp_enqueue_style(
            'eaar-easy-lightbox-style',
            EAAR_PLUGIN_URL . 'public/css/lightbox.css',
            array(),
            EAAR_VERSION
        );
		wp_localize_script(
			'eaar-easy-lightbox-script', 
			'EAAR_EASY_LIGHTBOX_LOCALIZE',
            [
				'fallbackImage' => EAAR_PLUGIN_URL . 'public/img/no-image-found.webp',
				'ariaLabels' => [
					'exit'  => __('Close lightbox', 'easy-architect'),
					'left'  => __('Previous image', 'easy-architect'),
					'right' => __('Next image', 'easy-architect'),
				]
			] 
        );
    }

}
