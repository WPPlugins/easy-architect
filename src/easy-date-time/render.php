<?php
/**
 * Easy Date & Time Block - Server-side render
 * 
 * @param array    $attributes Block attributes
 * @param string   $content    Block content
 * @param WP_Block $block      Block instance
 */

// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}

/** @var array $attributes */
/** @var WP_Block $block */
/** @var string $content */

(function() use ($attributes, $block) {

    // Get block attributes with defaults
    $datetime = $attributes['datetime'] ?? '';
    $display_format = $attributes['displayFormat'] ?? 'datetime';
    $custom_format = $attributes['customFormat'] ?? '';
    $show_relative = $attributes['showRelative'] ?? false;

    // Check for meta binding
    $is_bound = !empty($attributes['metadata']['bindings']['datetime']['args']['key']);
    $meta_key = $is_bound ? $attributes['metadata']['bindings']['datetime']['args']['key'] : '';

    // Get the datetime value - either from attribute or meta binding
    $datetime_value = '';
    if ($is_bound && $meta_key) {
        // Get from meta field
        $datetime_value = get_post_meta(get_the_ID(), $meta_key, true);
    } else {
        // Use direct attribute value
        $datetime_value = $datetime;
    }

    // Build CSS classes
    $css_classes = ['easy-architect-meta'];
    if ($show_relative && $display_format !== 'time') {
        $css_classes[] = 'easy-date-time-relative';
    }
    if ($is_bound) {
        $css_classes[] = 'easy-date-time-bound';
    }
    $css_classes[] = "easy-date-time-format-{$display_format}";

    // Early return if no valid datetime value
    if (empty($datetime_value)) {
        ?>
        <div <?php echo get_block_wrapper_attributes([ // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is already escaped.
            'class' => implode(' ', $css_classes)
        ]); ?>></div>
        <?php
        return;
    }

    // Validate datetime value
    $timestamp = strtotime($datetime_value);
    if ($timestamp === false) {
        // Try alternative parsing for ISO format
        $timestamp = strtotime(str_replace('T', ' ', $datetime_value));
    }

    // Early return if still invalid datetime
    if ($timestamp === false) {
        ?>
        <div <?php echo get_block_wrapper_attributes([ // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is already escaped.
            'class' => implode(' ', $css_classes)
        ]); ?>></div>
        <?php
        return;
    }

    // Format the datetime value
    $format_datetime = function($value, $display_format, $custom_format, $show_relative) {
        // Convert to timestamp
        $timestamp = strtotime($value);
        if ($timestamp === false) {
            // Try alternative parsing for ISO format
            $timestamp = strtotime(str_replace('T', ' ', $value));
        }
        
        if ($timestamp === false) {
            return __('Invalid date', 'easy-architect');
        }
        
        // Show relative time if requested (not for time-only display)
        if ($show_relative && $display_format !== 'time') {
            // Get today's date at midnight (strip time) - WordPress timezone aware
            $today = new DateTime('now', wp_timezone());
            $today->setTime(0, 0, 0); // Reset to midnight
            
            // Get selected date at midnight (strip time) - WordPress timezone aware  
            $selected_date = new DateTime('@' . $timestamp);
            $selected_date->setTimezone(wp_timezone()); // Convert to site timezone
            $selected_date->setTime(0, 0, 0); // Reset to midnight
            
            // Calculate difference in days (calendar days, not 24-hour periods)
            $diff_in_days = $today->diff($selected_date)->days;
            
            // Determine if it's past or future
            $is_past = $selected_date < $today;
            if ($is_past) {
                $diff_in_days = -$diff_in_days;
            }
            
            // Return relative time based on calendar days
            if ($diff_in_days === 0) {
                return __('Today', 'easy-architect');
            } elseif ($diff_in_days === 1) {
                return __('Tomorrow', 'easy-architect');
            } elseif ($diff_in_days === -1) {
                return __('Yesterday', 'easy-architect');
            } elseif ($diff_in_days > 1) {
                // translators: %d: Number of days in the future.
                return sprintf(_n('In %d day', 'In %d days', $diff_in_days, 'easy-architect'), $diff_in_days);
            } elseif ($diff_in_days < -1) {
                // translators: %d: Number of days ago.
                return sprintf(_n('%d day ago', '%d days ago', abs($diff_in_days), 'easy-architect'), abs($diff_in_days));
            }
        }
        
        // Determine format to use
        $format_string = '';
        
        switch ($display_format) {
            case 'date':
                $format_string = get_option('date_format');
                break;
            case 'time':
                $format_string = get_option('time_format');
                break;
            case 'custom':
                $format_string = !empty($custom_format) ? $custom_format : get_option('date_format') . ' ' . get_option('time_format');
                break;
            case 'datetime':
            default:
                $format_string = get_option('date_format') . ' ' . get_option('time_format');
                break;
        }
        
        // Format the date
        return date_i18n($format_string, $timestamp);
    };

    // Format the value (we know it's valid at this point)
    $formatted_value = $format_datetime($datetime_value, $display_format, $custom_format, $show_relative);

    ?>

    <div <?php echo get_block_wrapper_attributes([ // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is already escaped.
        'class' => implode(' ', $css_classes)
    ]); ?>>
        <time 
            class="easy-date-time-display" 
            datetime="<?php echo esc_attr($datetime_value); ?>"
        >
            <?php echo esc_html($formatted_value); ?>
        </time>
    </div>

<?php
})();
