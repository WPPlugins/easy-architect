<?php
/**
 * Easy Number Block - Server-side render
 *
 * @param array    $attributes Block attributes
 * @param string   $content    Block content
 * @param WP_Block $block      Block instance
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

(function() use ($attributes, $block) {

    // Get block attributes with defaults
    $number         = $attributes['number'] ?? 0;
    $calculations   = $attributes['calculations'] ?? [];
    $display_format = $attributes['displayFormat'] ?? 'raw';
    $custom_format  = $attributes['customFormat'] ?? '';

    // Check for meta binding for the number
    $is_bound = !empty($attributes['metadata']['bindings']['number']['args']['key']);
    $meta_key = $is_bound ? $attributes['metadata']['bindings']['number']['args']['key'] : '';

    // Get base number (from meta or attribute)
    $base_number = $number;
    if ( $is_bound && $meta_key ) {
        $meta_value = get_post_meta( get_the_ID(), $meta_key, true );
        if ( is_numeric( $meta_value ) ) {
            $base_number = floatval( $meta_value );
        }
    }

    // Build CSS classes
    $css_classes = ['easy-architect-meta', 'easy-number-block'];
    if ($is_bound) {
        $css_classes[] = 'easy-number-bound';
    }
    $css_classes[] = "easy-number-format-{$display_format}";

    // Calculation logic - new clean structure
    $calculate_chained_result = function( $base_number, $calculations ) {
        if ( ! is_numeric( $base_number ) ) {
            return 0;
        }
        
        $result = floatval( $base_number );
        
        if ( ! is_array( $calculations ) || empty( $calculations ) ) {
            return $result;
        }
        
        foreach ( $calculations as $calc ) {
            $operation = $calc['operation'] ?? null;
            $value = floatval( $calc['value'] ?? 0 );
            
            switch ( $operation ) {
                case 'add':
                    $result += $value;
                    break;
                case 'subtract':
                    $result -= $value;
                    break;
                case 'multiply':
                    $result *= $value;
                    break;
                case 'divide':
                    $result = $value != 0 ? $result / $value : '∞';
                    break;
                case 'modulo':
                    $result = $value != 0 ? fmod($result, $value) : '∞';
                    break;
                default:
                    break;
            }
        }
        
        return $result;
    };

    // Format the number value
    $format_number = function( $value, $display_format, $custom_format ) {
        if ( ! is_numeric( $value ) ) {
            return __( 'Invalid number', 'easy-architect' );
        }
        
        $num = floatval( $value );

        switch ( $display_format ) {
            case 'integer':
                return number_format_i18n( round( $num ), 0 );
            case 'decimal1':
                return number_format_i18n( $num, 1 );
            case 'decimal2':
                return number_format_i18n( $num, 2 );
            case 'custom':
                if ( ! empty( $custom_format ) ) {
                    // Sanitize format string for security
                    $safe_format = preg_replace('/[^%0-9\$\.\-+ fdsxXbcueEoO\'",:;\/\(\)\[\]\{\}_|~@#\?\!\&\=\*\^\\\\a-zA-Z]/u', '', $custom_format);
                    $safe_format = mb_substr($safe_format, 0, 100);
                    
                    try {
                        $formatted = @sprintf( $safe_format, $num );
                        return $formatted !== false ? $formatted : __( 'Invalid format string', 'easy-architect' );
                    } catch ( \Throwable $e ) {
                        return __( 'Invalid format string', 'easy-architect' );
                    }
                }
                return $num;
            case 'raw':
            default:
                return $num;
        }
    };

    // Calculate and format the result
    $calculated_value = $calculate_chained_result( $base_number, $calculations );
    $formatted_value = $format_number( $calculated_value, $display_format, $custom_format );

    ?>

    <div <?php echo get_block_wrapper_attributes([ // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is already escaped.
        'class' => implode(' ', $css_classes)
    ]);  ?>>
        <span class="easy-number-display">
            <?php echo esc_html( $formatted_value ); ?>
        </span>
    </div>

<?php
})();