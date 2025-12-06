<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}
/**
 * EAAR_Helpers
 * Helper Functions
 *
 * @package Easy_Architect
 */

class EAAR_Helpers {
    /**
     * Safely retrieve and sanitize POST data
     *
     * @param string $key The POST key to retrieve
     * @param string $type Sanitization type: 'text', 'textarea', 'email', 'url', 'key', 'int', 'bool', 'array'
     * @param mixed $default Default value if key doesn't exist
     * @return mixed Sanitized value or default
     */
    public static function post($key, $type = 'text', $default = '') {
        // phpcs:disable WordPress.Security.NonceVerification.Missing -- This is a helper function; nonce verification should be done by the caller before using this method
        if (!isset($_POST[$key])) {
            return $default;
        }

        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- Value is sanitized based on type parameter below
        $value = wp_unslash($_POST[$key]);
        // phpcs:enable WordPress.Security.NonceVerification.Missing

        switch ($type) {
            case 'text':
                return sanitize_text_field($value);
            
            case 'textarea':
                return sanitize_textarea_field($value);
            
            case 'email':
                return sanitize_email($value);
            
            case 'url':
                return esc_url_raw($value);
            
            case 'key':
                return sanitize_key($value);
            
            case 'int':
                return intval($value);
            
            case 'bool':
                return !empty($value);
            
            case 'array':
                return is_array($value) ? array_map('sanitize_text_field', $value) : [];
            
            default:
                return sanitize_text_field($value);
        }
    }

    /**
     * Safely retrieve and sanitize GET data
     *
     * @param string $key The GET key to retrieve
     * @param string $type Sanitization type
     * @param mixed $default Default value if key doesn't exist
     * @return mixed Sanitized value or default
     */
    public static function get($key, $type = 'text', $default = '') {
        // phpcs:disable WordPress.Security.NonceVerification.Recommended -- This is a helper function; nonce verification should be done by the caller when required
        if (!isset($_GET[$key])) {
            return $default;
        }

        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- Value is sanitized based on type parameter below
        $value = wp_unslash($_GET[$key]);
        // phpcs:enable WordPress.Security.NonceVerification.Recommended

        switch ($type) {
            case 'text':
                return sanitize_text_field($value);
            
            case 'key':
                return sanitize_key($value);
            
            case 'int':
                return intval($value);
            
            default:
                return sanitize_text_field($value);
        }
    }
}