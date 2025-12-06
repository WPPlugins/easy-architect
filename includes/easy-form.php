<?php
/**
 * Easy Form Handler
 *
 * Handles form submissions, file uploads, spam detection, and email notifications.
 *
 * @package EasyArchitect
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Class EAAR_Easy_Form
 *
 * Processes contact form submissions with support for file uploads,
 * spam detection via honeypot, and encrypted email addresses.
 */
class EAAR_Easy_Form {

    /**
     * Constructor - Register form submission hooks
     */
    public function __construct() {
        add_action( 'admin_post_easy_form_submit', [ $this, 'handle_easy_form_submit' ] );
        add_action( 'admin_post_nopriv_easy_form_submit', [ $this, 'handle_easy_form_submit' ] );
        add_action( 'eaar_cleanup_form_file', 'wp_delete_file' );
    }

    /* -------------------------------------------------------------
     * Encryption helpers
     * ------------------------------------------------------------- */

    /**
     * Encrypt data using AES-256-CBC
     *
     * @param string $data The data to encrypt.
     * @param string $key  The encryption key.
     * @return string      Base64 encoded encrypted data with IV.
     */
    public static function encrypt( $data, $key ) {
        $method = 'AES-256-CBC';
        $iv     = openssl_random_pseudo_bytes( openssl_cipher_iv_length( $method ) );
        $enc    = openssl_encrypt( $data, $method, $key, 0, $iv );
        return base64_encode( $iv . $enc );
    }

    /**
     * Decrypt data using AES-256-CBC
     *
     * @param string $data Base64 encoded encrypted data with IV.
     * @param string $key  The encryption key.
     * @return string|false Decrypted data or false on failure.
     */
    public static function decrypt( $data, $key ) {
        $method    = 'AES-256-CBC';
        $decoded   = base64_decode( $data );
        $iv_length = openssl_cipher_iv_length( $method );

        $iv        = substr( $decoded, 0, $iv_length );
        $encrypted = substr( $decoded, $iv_length );

        return openssl_decrypt( $encrypted, $method, $key, 0, $iv );
    }

    /* -------------------------------------------------------------
     * File upload handlers
     * ------------------------------------------------------------- */

    /**
     * Upload a single file
     *
     * @param array      $file          File data from $_FILES.
     * @param array|null $allowed_mimes Optional. WordPress mime types array to restrict uploads.
     * @return string|null File path on success, null on failure.
     */
    private function upload_file( $file, $allowed_mimes = null ) {
        if ( empty( $file['tmp_name'] ) || ! is_uploaded_file( $file['tmp_name'] ) ) {
            return null;
        }

        $overrides = [
            'test_form' => false,
        ];

        if ( $allowed_mimes !== null ) {
            $overrides['mimes'] = $allowed_mimes;
        }

        $upload = wp_handle_upload( $file, $overrides );

        if ( ! isset( $upload['error'] ) && isset( $upload['file'] ) ) {
            return $upload['file'];
        }

        return null;
    }

    /**
     * Convert accept CSV to WordPress mime types array
     *
     * Converts comma-separated preset IDs (e.g., 'images,pdf,word') into
     * a WordPress-compatible mime types array for file validation.
     *
     * @param string $accept CSV of preset IDs.
     * @return array WordPress mime types array ['jpg|jpeg|jpe' => 'image/jpeg', ...].
     */
    private function accept_to_wp_mimes( $accept ) {
        $mime_map = [
            'images' => [
                'jpg|jpeg|jpe' => 'image/jpeg',
                'gif'          => 'image/gif',
                'png'          => 'image/png',
                'bmp'          => 'image/bmp',
                'tiff|tif'     => 'image/tiff',
                'webp'         => 'image/webp',
                'ico'          => 'image/x-icon',
                'heic'         => 'image/heic',
            ],
            'audio' => [
                'mp3|m4a|m4b'  => 'audio/mpeg',
                'ogg|oga'      => 'audio/ogg',
                'wav'          => 'audio/wav',
                'wma'          => 'audio/x-ms-wma',
            ],
            'video' => [
                'mp4|m4v'      => 'video/mp4',
                'mov|qt'       => 'video/quicktime',
                'avi'          => 'video/x-msvideo',
                'wmv'          => 'video/x-ms-wmv',
                'webm'         => 'video/webm',
                'mkv'          => 'video/x-matroska',
            ],
            'pdf' => [
                'pdf' => 'application/pdf',
            ],
            'word' => [
                'doc'  => 'application/msword',
                'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            ],
            'excel' => [
                'xls'  => 'application/vnd.ms-excel',
                'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            ],
            'text' => [
                'txt' => 'text/plain',
            ],
            'archive' => [
                'zip' => 'application/zip',
                'rar' => 'application/x-rar-compressed',
            ],
        ];

        $accept_ids    = array_filter( array_map( 'trim', explode( ',', $accept ) ) );
        $allowed_mimes = [];

        foreach ( $accept_ids as $id ) {
            if ( isset( $mime_map[ $id ] ) ) {
                $allowed_mimes = array_merge( $allowed_mimes, $mime_map[ $id ] );
            }
        }

        return $allowed_mimes;
    }

    /**
     * Process all uploaded files from $_FILES
     *
     * Handles both single and multiple file uploads per field.
     * Validates against allowed mime types from hidden accept field.
     * Returns array with file paths and total size.
     *
     * @return array ['files' => [...], 'total_size' => int].
     */
    private function process_file_uploads() {
        $attachments = [];
        $total_size  = 0;

        // phpcs:disable WordPress.Security.NonceVerification.Missing -- Nonce verified in handle_easy_form_submit() before this method is called
        foreach ( $_FILES as $field_name => $file ) {
            // Get allowed mime types from hidden field
            $clean_name    = str_replace( '[]', '', $field_name );
            $accept_field  = "{$clean_name}__accept";
            $allowed_mimes = null;

            $accept = EAAR_Helpers::post( $accept_field );
            if ( $accept ) {
                $allowed_mimes = $this->accept_to_wp_mimes( $accept );
            }

            // Handle multiple files in a single field
            if ( is_array( $file['tmp_name'] ) ) {
                foreach ( $file['tmp_name'] as $key => $tmp_name ) {
                    $single_file = [
                        'name'     => $file['name'][ $key ],
                        'type'     => $file['type'][ $key ],
                        'tmp_name' => $tmp_name,
                        'error'    => $file['error'][ $key ],
                        'size'     => $file['size'][ $key ],
                    ];

                    $uploaded = $this->upload_file( $single_file, $allowed_mimes );
                    if ( $uploaded ) {
                        $attachments[] = $uploaded;
                        $total_size   += $single_file['size'];
                    }
                }
            } else {
                // Handle single file
                $uploaded = $this->upload_file( $file, $allowed_mimes );
                if ( $uploaded ) {
                    $attachments[] = $uploaded;
                    $total_size   += $file['size'];
                }
            }
        }
        // phpcs:enable WordPress.Security.NonceVerification.Missing

        return [
            'files'      => $attachments,
            'total_size' => $total_size,
        ];
    }

    /**
     * Schedule file cleanup
     *
     * Schedules files for deletion after 7 days using WordPress cron.
     *
     * @param array $files Array of file paths to schedule for deletion.
     */
    private function schedule_file_cleanup( $files ) {
        $timestamp = time() + ( 7 * DAY_IN_SECONDS ); // 7 days from now
        
        foreach ( $files as $file ) {
            wp_schedule_single_event( $timestamp, 'eaar_cleanup_form_file', [ $file ] );
        }
    }

    /* -------------------------------------------------------------
     * Redirect helper
     * ------------------------------------------------------------- */

    /**
     * Redirect with status code
     *
     * Redirects user back to form with status code:
     * 1 = success, 2 = spam collected, 3 = error
     *
     * @param int $status Status code for redirect.
     */
    private function redirect_with_status( $status = 1 ) {
        $form_id = EAAR_Helpers::post( '_fid' );
        $referer = wp_get_referer();

        if ( $referer ) {
            $url = add_query_arg(
                [
                    'efs' => $status,
                    'fid' => $form_id,
                ],
                $referer
            );
        } else {
            $url = add_query_arg( 'efs', $status, home_url() );
        }

        wp_safe_redirect( $url );
        exit;
    }

    /* -------------------------------------------------------------
     * Main form handler
     * ------------------------------------------------------------- */

    /**
     * Handle form submission
     *
     * Main entry point for processing form submissions.
     * Validates nonce, checks for spam, processes files, and sends email.
     */
    public function handle_easy_form_submit() {

        // Verify nonce
        $nonce = EAAR_Helpers::post( '_easy_form_nonce' );
        if ( ! $nonce || ! wp_verify_nonce( $nonce, 'easy_form_submit' ) ) {
            wp_die( esc_html__( 'Security check failed', 'easy-architect' ) );
        }

        // Honeypot spam detection
        // phpcs:ignore WordPress.Security.NonceVerification.Missing -- Nonce already verified above
        $is_spam = isset( $_POST['_web-swipe'] );

        // Decrypt and validate recipient email
        // phpcs:disable WordPress.Security.NonceVerification.Missing -- Nonce already verified above
        // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- Encrypted value is decrypted and then sanitized
        $encrypted_email = isset( $_POST['_email'] ) ? wp_unslash( $_POST['_email'] ) : '';
        $email           = sanitize_email( self::decrypt( $encrypted_email, wp_salt() ) );

        if ( ! is_email( $email ) ) {
            $this->redirect_with_status( 3 );
        }

        // Check for spam collection email
        $spam_email = null;

        if ( isset( $_POST['_collect_spam'] ) ) {
            // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- Encrypted value is decrypted and then sanitized
            $encrypted_spam_email = wp_unslash( $_POST['_collect_spam'] );
            $spam_email           = sanitize_email( self::decrypt( $encrypted_spam_email, wp_salt() ) );

            if ( ! is_email( $spam_email ) ) {
                $spam_email = null;
            }
        }
        // phpcs:enable WordPress.Security.NonceVerification.Missing

        // Determine recipient based on spam status
        if ( $is_spam ) {
            if ( $spam_email ) {
                $send_to = $spam_email;
            } else {
                // Silent success for spam bots without collection email
                $this->redirect_with_status( 1 );
                return;
            }
        } else {
            $send_to = $email;
        }

        // Build email body
        $form_name = EAAR_Helpers::post( '_fname', 'text', __( 'Contact Form', 'easy-architect' ) );

        $body  = '<div style="font-family:Arial, sans-serif; font-size:14px; color:#333;">';
        $body .= '<h2 style="margin-bottom:10px;">' . esc_html( $form_name ) . '</h2>';
        $body .= '<table style="width:100%; border-collapse:collapse; border:1px solid #ddd;">';
        $body .= '<thead><tr>
            <th style="padding:8px; background:#f7f7f7; border-bottom:1px solid #ddd; width:30%; text-align:left;">' . esc_html__( 'Field', 'easy-architect' ) . '</th>
            <th style="padding:8px; background:#f7f7f7; border-bottom:1px solid #ddd; text-align:left;">' . esc_html__( 'Value', 'easy-architect' ) . '</th>
        </tr></thead>';
        $body .= '<tbody>';

        // phpcs:disable WordPress.Security.NonceVerification.Missing -- Nonce already verified above
        foreach ( $_POST as $key => $value ) {
            // Skip internal/system fields
            if ( 
                str_starts_with( $key, '_' ) 
                || str_ends_with( $key, '__label' ) 
                || str_ends_with( $key, '__accept' ) 
                || $key === 'action' ) {
                    continue;
            }

            // Get field label
            $label_key = $key . '__label';
            $label     = isset( $_POST[ $label_key ] )
                ? sanitize_text_field( wp_unslash( $_POST[ $label_key ] ) )
                : ucfirst( str_replace( [ '_', '-' ], ' ', $key ) );

            // Sanitize and format value
            if ( is_array( $value ) ) {
                $value = implode( ', ', array_map( 'sanitize_text_field', wp_unslash( $value ) ) );
            } else {
                $value = sanitize_text_field( wp_unslash( $value ) );
            }

            $body .= '<tr>
                <td style="padding:8px; border-bottom:1px solid #eee;"><strong>' . esc_html( $label ) . '</strong></td>
                <td style="padding:8px; border-bottom:1px solid #eee;">' . nl2br( esc_html( $value ) ) . '</td>
            </tr>';
        }
        // phpcs:enable WordPress.Security.NonceVerification.Missing

        $body .= '</tbody></table>';

        // Process file uploads
        $upload_result = $this->process_file_uploads();
        $attachments   = $upload_result['files'];
        $total_size    = $upload_result['total_size'];
        $size_limit    = 20 * MB_IN_BYTES; // 20MB

        // Determine if files should be attached or linked
        $attach_files = $total_size <= $size_limit;

        // Add file information to email body
        if ( ! empty( $attachments ) ) {
            $body .= '<h3 style="margin-top:20px;">' . esc_html__( 'Uploaded Files', 'easy-architect' ) . '</h3>';
            $body .= '<ul>';
            
            foreach ( $attachments as $file_path ) {
                $file_name = basename( $file_path );
                
                if ( $attach_files ) {
                    $body .= '<li>' . esc_html( $file_name ) . '</li>';
                } else {
                    // Generate download URL
                    $upload_dir = wp_upload_dir();
                    $file_url   = str_replace( $upload_dir['basedir'], $upload_dir['baseurl'], $file_path );
                    $body      .= '<li><a href="' . esc_url( $file_url ) . '">' . esc_html( $file_name ) . '</a></li>';
                }
            }
            
            $body .= '</ul>';
            
            if ( ! $attach_files ) {
                $body .= '<p style="color:#666; font-size:12px;"><em>' . 
                         esc_html__( 'Files are too large to attach. Download links will be available for 7 days.', 'easy-architect' ) . 
                         '</em></p>';
            }
        }

        $body .= '</div>';

        // Send email
        $subject = __( 'Form Submission', 'easy-architect' ) . ' - ' . $form_name;
        $headers = [ 'Content-Type: text/html; charset=UTF-8' ];

        wp_mail( $send_to, $subject, $body, $headers, $attach_files ? $attachments : [] );

        // Cleanup or schedule cleanup
        if ( $attach_files ) {
            // Delete immediately if attached to email
            foreach ( $attachments as $file ) {
                wp_delete_file( $file );
            }
        } else {
            // Schedule deletion after 7 days
            $this->schedule_file_cleanup( $attachments );
        }

        // Redirect with success
        $this->redirect_with_status( 1 );
    }
}
