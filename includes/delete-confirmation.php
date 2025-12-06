<?php
/**
 * EAAR Delete Confirmation Class
 *
 * Manages delete confirmation modals and AJAX deletion processing
 * for both meta fields and post types in the EAAR plugin.
 *
 * @since 1.0.0
 */
class EAAR_Delete_Confirmation {
    
    /**
     * Initialize the delete confirmation system.
     *
     * Hooks into WordPress admin to enqueue scripts and handle AJAX requests.
     *
     * @since 1.0.0
     */
    public function __construct() {
        add_action('admin_enqueue_scripts', [$this, 'enqueue_scripts']);
        add_action('wp_ajax_eaar_delete_items', [$this, 'handle_ajax_delete']);
    }
    
    /**
     * Enqueue scripts and styles for delete confirmation modal.
     *
     * Only loads on EAAR admin pages to avoid unnecessary resource loading.
     * Handles all dependencies automatically through WordPress enqueue system.
     *
     * @since 1.0.0
     * @param string $hook The current admin page hook.
     * @return void
     */
    public function enqueue_scripts(string $hook): void {
        // Only load on EAAR pages
        if (strpos($hook, 'eaar') === false) {
            return;
        }

        // Enqueue custom styles (auto-loads wp-jquery-ui-dialog CSS)
        wp_enqueue_style(
            'eaar-delete-confirmation-style',
            EAAR_PLUGIN_URL . 'admin/css/delete-confirmation.css',
            array('wp-jquery-ui-dialog'),
            EAAR_VERSION
        );
        
        // Enqueue custom script (auto-loads jquery and jquery-ui-dialog)
        wp_enqueue_script(
            'eaar-delete-confirmation',
            EAAR_PLUGIN_URL . 'admin/js/delete-confirmation.js',
            array('jquery', 'jquery-ui-dialog'),
            EAAR_VERSION,
            true
        );
        
        // Pass secure nonce, AJAX URL, and localized strings to JavaScript
        wp_localize_script('eaar-delete-confirmation', 'eaar_delete_vars', array(
            'nonce' => wp_create_nonce('eaar_delete'),
            'ajaxurl' => admin_url('admin-ajax.php'),
            'i18n' => array(
                'delete_item' => __('Delete Item', 'easy-architect'),
                'delete_items' => __('Delete Items', 'easy-architect'),
                'confirm_delete_single' => __('Are you sure you want to delete this item?', 'easy-architect'),
                // translators: %d: Number of items to delete.
                'confirm_delete_multiple' => __('Are you sure you want to delete these %d items?', 'easy-architect'),
                'keep_data_recommended' => __('Keep associated data (recommended)', 'easy-architect'),
                'delete_permanently' => __('Delete all data permanently', 'easy-architect'),
                'delete_button' => __('Delete', 'easy-architect'),
                'cancel_button' => __('Cancel', 'easy-architect'),
                'error_prefix' => __('Error: ', 'easy-architect'),
                'unknown_error' => __('Unknown error occurred.', 'easy-architect'),
                'invalid_response' => __('Server returned invalid response: ', 'easy-architect'),
                'network_error' => __('Network error occurred. Please try again.', 'easy-architect')
            )
        ));
    }
    
    /**
     * Handle AJAX delete requests.
     *
     * Processes deletion of meta fields or post types with proper security checks,
     * validation, and error handling. Supports both single and bulk deletions.
     *
     * @since 1.0.0
     * @return void Sends JSON response and exits.
     */
    public function handle_ajax_delete(): void {
        try {
            // Verify request security
            $this->verify_delete_request();
            
            // Sanitize and validate input data
            $request_data = $this->sanitize_delete_request();
            
            // Process deletions
            $result = $this->process_deletions(
                $request_data['item_type'], 
                $request_data['item_ids'], 
                $request_data['keep_data']
            );
            
            // Send success response
            if ($result['deleted_count'] > 0) {
                $this->send_success_response($result);
            } else {
                $this->send_error_response(
                    __('No items were deleted', 'easy-architect'), 
                    $result['errors']
                );
            }
            
        } catch (Exception $e) {
            $this->send_error_response(
                __('Exception:', 'easy-architect') . ' ' . $e->getMessage()
            );
        } catch (Error $e) {
            $this->send_error_response(
                __('Fatal Error:', 'easy-architect') . ' ' . $e->getMessage()
            );
        }
    }
    
    /**
     * Verify the security of the delete request.
     *
     * Checks for nonce presence and validity to prevent CSRF attacks.
     *
     * @since 1.0.0
     * @throws Exception If security verification fails.
     * @return void
     */
    private function verify_delete_request(): void {
        $nonce = EAAR_Helpers::post('nonce');
        
        if (empty($nonce)) {
            throw new Exception('No security nonce provided');
        }
        
        if (!wp_verify_nonce($nonce, 'eaar_delete')) {
            throw new Exception('Security verification failed');
        }
    }
    
    /**
     * Sanitize and validate the delete request data.
     *
     * Ensures all required fields are present and properly formatted.
     *
     * @since 1.0.0
     * @throws Exception If validation fails.
     * @return array Sanitized request data.
     */
    private function sanitize_delete_request(): array {
        $item_type = EAAR_Helpers::post('item_type');
        
        // phpcs:disable WordPress.Security.NonceVerification.Missing -- Nonce verified in verify_delete_request()
        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- Sanitized on next line
        $raw_item_ids = isset($_POST['item_ids']) ? wp_unslash($_POST['item_ids']) : null;
        // phpcs:enable WordPress.Security.NonceVerification.Missing
        
        // Handle item_ids as either array or string from URLSearchParams
        $item_ids = is_array($raw_item_ids) 
            ? array_map('intval', $raw_item_ids)
            : ($raw_item_ids ? [intval($raw_item_ids)] : []);
        
        $keep_data = EAAR_Helpers::post('keep_data', 'bool', false);
        
        // Validate data
        if (empty($item_type) || empty($item_ids) || !in_array($item_type, ['meta', 'post_type'], true)) {
            throw new Exception('Invalid request data provided');
        }
        
        return [
            'item_type' => $item_type,
            'item_ids' => $item_ids,
            'keep_data' => $keep_data
        ];
    }
    
    /**
     * Process the actual deletion of items.
     *
     * Attempts to delete each item and tracks success/failure counts.
     *
     * @since 1.0.0
     * @param string $item_type Type of item ('meta' or 'post_type').
     * @param array  $item_ids  Array of item IDs to delete.
     * @param bool   $keep_data Whether to preserve associated user data.
     * @throws Exception If database object is unavailable.
     * @return array Deletion results with counts and errors.
     */
    private function process_deletions(string $item_type, array $item_ids, bool $keep_data): array {
        global $eaardb;
        
        if (!$eaardb) {
            throw new Exception('Database object not available');
        }
        
        $deleted_count = 0;
        $errors = [];
        
        foreach ($item_ids as $id) {
            try {
                $result = $this->delete_single_item($eaardb, $item_type, $id, $keep_data);
                
                if ($result === true || $result > 0) {
                    $deleted_count++;
                } else {
                    $errors[] = sprintf(
                        // translators: %d: Item ID.
                        __('Failed to delete item ID: %d', 'easy-architect'),
                        $id
                    );
                }
                
            } catch (Exception $e) {
                $errors[] = sprintf(
                    // translators: %1$d: Item ID, %2$s: Error message.
                    __('Error deleting item ID %1$d: %2$s', 'easy-architect'),
                    $id,
                    $e->getMessage()
                );
            }
        }
        
        return [
            'deleted_count' => $deleted_count,
            'errors' => $errors
        ];
    }
    
    /**
     * Delete a single item using the appropriate database method.
     *
     * @since 1.0.0
     * @param EAAR_Database $eaardb    Database instance.
     * @param string        $item_type Type of item to delete.
     * @param int           $id        Item ID to delete.
     * @param bool          $keep_data Whether to preserve user data.
     * @return mixed Result from database deletion method.
     */
    private function delete_single_item(EAAR_Database $eaardb, string $item_type, int $id, bool $keep_data) {
        if ($item_type === 'meta') {
            return $eaardb->delete_meta($id, !$keep_data);
        } else {
            return $eaardb->delete_post_type($id, !$keep_data);
        }
    }
    
    /**
     * Send a success response to the client.
     *
     * @since 1.0.0
     * @param array $result Deletion results.
     * @return void
     */
    private function send_success_response(array $result): void {
        $message = sprintf(
            // translators: %d: Item ID(s).
            _n(
                '%d item deleted successfully',
                '%d items deleted successfully', 
                $result['deleted_count'],
                'easy-architect'
            ),
            $result['deleted_count']
        );
        
        if (!empty($result['errors'])) {
            $message .= '. ' . __('Some errors occurred:', 'easy-architect') . ' ' . implode(', ', $result['errors']);
        }
        
        wp_send_json_success([
            'deleted_count' => $result['deleted_count'],
            'message' => $message,
            'errors' => $result['errors']
        ]);
    }
    
    /**
     * Send an error response to the client.
     *
     * @since 1.0.0
     * @param string $message Main error message.
     * @param array  $errors  Optional additional error details.
     * @return void
     */
    private function send_error_response(string $message, array $errors = []): void {
        if (!empty($errors)) {
            $message .= '. ' . __('Errors:', 'easy-architect') . ' ' . implode(', ', $errors);
        }
        
        wp_send_json_error($message);
    }
}
