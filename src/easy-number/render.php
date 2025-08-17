<?php
/**
 * Easy Number Block - Server-side render
 *
 * @param array    $attributes Block attributes
 * @param string   $content    Block content (not used for dynamic blocks)
 * @param WP_Block $block      Block instance
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

// Get block attributes with defaults
$numbers        = $attributes['numbers'] ?? [ [ 'value' => 0, 'operation' => null ] ];
$display_format = $attributes['displayFormat'] ?? 'raw';
$custom_format  = $attributes['customFormat'] ?? '';

// Check for meta binding for the first value
$is_bound = !empty($attributes['metadata']['bindings']['number']['args']['key']);
$meta_key = $is_bound ? $attributes['metadata']['bindings']['number']['args']['key'] : '';

if ( $is_bound && $meta_key ) {
    $meta_value = get_post_meta( get_the_ID(), $meta_key, true );
    if ( isset( $numbers[0] ) ) {
        $numbers[0]['value'] = $meta_value;
    }
}

// Build CSS classes
$css_classes = ['easy-architect-meta', 'easy-number-block'];
if ($is_bound) {
    $css_classes[] = 'easy-number-bound';
}
$css_classes[] = "easy-number-format-{$display_format}";

// Early return if no valid numbers
if ( empty( $numbers ) || ! isset( $numbers[0]['value'] ) ) {
    ?>
    <div <?php echo get_block_wrapper_attributes([
        'class' => implode(' ', $css_classes)
    ]); ?>></div>
    <?php
    return;
}

// Calculation logic as anonymous function (now with modulo)
$calculate_chained_result = function( $numbers ) {
    if ( ! is_array( $numbers ) || count( $numbers ) === 0 ) {
        return '';
    }
    $result = floatval( $numbers[0]['value'] );
    for ( $i = 0; $i < count( $numbers ) - 1; $i++ ) {
        $operation = $numbers[$i]['operation'] ?? null;
        $next_value = floatval( $numbers[$i + 1]['value'] );
        switch ( $operation ) {
            case 'add':
                $result += $next_value;
                break;
            case 'subtract':
                $result -= $next_value;
                break;
            case 'multiply':
                $result *= $next_value;
                break;
            case 'divide':
                $result = $next_value != 0 ? $result / $next_value : '∞';
                break;
            case 'modulo':
                $result = $next_value != 0 ? fmod($result, $next_value) : '∞';
                break;
            default:
                break;
        }
    }
    return $result;
};

// Format the number value as anonymous function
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
                try {
                    return sprintf( $custom_format, $num );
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

$calculated_value = $calculate_chained_result( $numbers );
$formatted_value = $format_number( $calculated_value, $display_format, $custom_format );

?>

<div <?php echo get_block_wrapper_attributes([
    'class' => implode(' ', $css_classes)
]); ?>>
    <span class="easy-number-display">
        <?php echo esc_html( $formatted_value ); ?>
    </span>
</div>
