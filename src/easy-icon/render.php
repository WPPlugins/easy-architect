<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

(function() use ($attributes, $block) {

    // --- Block attributes ---
    $icon              = $attributes['icon'] ?? 'star';
    $justify_content   = $attributes['justifyContent'] ?? 'flex-start';
    $icon_size         = $attributes['iconSize'] ?? '40px';
    $icon_gap          = $attributes['iconGap'] ?? '4px';
    $stroke_width_raw  = $attributes['strokeWidth'] ?? '1px';
    $fill_color        = $attributes['fillColor'] ?? '#ffffff';
    $partial_color     = $attributes['partialColor'] ?? '#f0b90b';
    $stroke_color      = $attributes['strokeColor'] ?? '#333333';
    $processed_path    = $attributes['processedPath'] ?? '';
    $view_box          = $attributes['viewBox'] ?? '0 0 40 40';
    $enable_rating     = $attributes['enableRating'] ?? false;
    $instance_id       = $attributes['instanceId'] ?? null;
    $display_as_text   = $attributes['displayAsText'] ?? false;
    $display_format    = $attributes['displayFormat'] ?? '%1$.1f / %2$d';
    $display_format    = preg_replace(
        '/[^%0-9\$\.\-+ fdsxXbcueEoO\'",:;\/\(\)\[\]\{\}_|~@#\?\!\&\=\*\^\\\\a-zA-Z]/u',
        '',
        $display_format
    );
    $display_format = mb_substr($display_format, 0, 100);

    // --- Meta binding logic for repeat ---
    $repeat_meta_key = $attributes['metadata']['bindings']['repeat']['args']['key'] ?? '';
    if ( $repeat_meta_key ) {
        $repeat = get_post_meta( get_the_ID(), $repeat_meta_key, true );
        $repeat = is_numeric( $repeat ) ? round( $repeat ) : 0;
    } else {
        $repeat = $attributes['repeat'] ?? 0;
    }

    // --- Meta binding logic for partialFill ---
    $partial_fill_meta_key = $attributes['metadata']['bindings']['partialFill']['args']['key'] ?? '';
    if ( $partial_fill_meta_key ) {
        $partial_fill = get_post_meta( get_the_ID(), $partial_fill_meta_key, true );
        $partial_fill = is_numeric( $partial_fill ) ? (float) $partial_fill : 0;
    } else {
        $partial_fill = $attributes['partialFill'] ?? 0;
    }

    // --- Rating data ---
    $post_id = get_the_ID();
    $rating       = 0;
    $rating_count = 0;
    if ( $instance_id ) {
        $stats = EAAR_Easy_Icon::get_rating( $post_id, $instance_id );
        $rating = number_format( floatval( $stats['average'] ), 1 );
        $rating_count = intval( $stats['count'] );
    }

    $unique_id       = $instance_id && $post_id ? $instance_id . '_' . $post_id : uniqid('easy_icon_');

    // --- CSS and SVG IDs ---
    $css_justify     = match ( $justify_content ) {
        'flex-start'    => 'flex-start',
        'center'        => 'center',
        'flex-end'      => 'flex-end',
        'space-between' => 'space-between',
        default         => 'flex-start'
    };
    $stroke_width    = (float) preg_replace( '/[^0-9.]/', '', $stroke_width_raw );
    $icon_path_id    = "iconPath_{$unique_id}";
    $clip_path_id    = "clip_{$unique_id}";
    $base_fill_id    = "baseFill_{$unique_id}";
    $css_classes     = [ 'easy-architect-meta' ];

    // --- Early return if no icons to display ---
    if ( $repeat <= 0 ) {
        ?>
        <div <?php
            echo get_block_wrapper_attributes( [ 'class' => implode( ' ', $css_classes ) ] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is already escaped. ?>>
            </div>
        <?php
        return;
    }

    // --- Prepare cutoff percentages for partial fills ---
    $cutoff_percentages = [];
    $total_width        = 100;
    $stroke_padding     = $stroke_width;
    $available_width    = $total_width - ( $stroke_padding * 2 );
    $unit_width         = $available_width / 12;
    for ( $i = 1; $i <= 10; $i++ ) {
        if ( $i === 1 ) {
            $cutoff_percent = $stroke_padding + ( $unit_width * 2 );
        } elseif ( $i <= 9 ) {
            $cutoff_percent = $stroke_padding + ( $unit_width * 2 ) + ( $unit_width * ( $i - 1 ) );
        } else {
            $cutoff_percent = $stroke_padding + $available_width;
        }
        $cutoff_percentages[] = $cutoff_percent;
    }

    // --- Fallback SVG path ---
    if ( empty( $processed_path ) ) {
        $processed_path = 'M20 2l6.18 12.54L40 16.62l-10 9.74L32.36 40 20 33.46 7.64 40 10 26.36 0 16.62l13.82-2.08L20 2z';
    }

    $partial_fill = ($enable_rating) ? $rating : $partial_fill;

    $wrapper_attributes = get_block_wrapper_attributes(
        [
            'class'                => implode( ' ', $css_classes ),
            'data-unique-id'       => esc_attr( $unique_id ),
            'data-post-id'         => esc_attr( $post_id ),
            'data-instance-id'     => esc_attr( $instance_id ),
            'data-rating-value'    => esc_attr( $rating ),
            'data-partial-color'   => esc_attr( $partial_color ),
            'data-fill-color'      => esc_attr( $fill_color ),
            'data-display-format'  => esc_attr( $display_format ),
            'data-repeat'          => esc_attr( $repeat ),
            'data-enable-rating'   => esc_attr( $enable_rating ? '1' : '0' ),
        ]
    );

    // --- Output ---
    ?>
    <div <?php 
        echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is already escaped. ?>> 
        <!-- SVG Definitions -->
        <svg style="position: absolute; height: 0; width: 0;">
            <defs>
                <path id="<?php echo esc_attr( $icon_path_id ); ?>" d="<?php echo esc_attr( $processed_path ); ?>" />
                <clipPath id="<?php echo esc_attr( $clip_path_id ); ?>">
                    <use href="#<?php echo esc_attr( $icon_path_id ); ?>" />
                </clipPath>
                <linearGradient id="<?php echo esc_attr( $base_fill_id ); ?>" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" style="stop-color: <?php echo esc_attr( $partial_color ); ?>; stop-opacity: 1;" />
                    <stop offset="100%" style="stop-color: <?php echo esc_attr( $fill_color ); ?>; stop-opacity: 1;" />
                </linearGradient>
                <?php for ( $i = 1; $i <= 10; $i++ ) : ?>
                    <linearGradient
                        id="partialFill-<?php echo esc_attr( $i * 10 ); ?>-<?php echo esc_attr( $unique_id ); ?>"
                        href="#<?php echo esc_attr( $base_fill_id ); ?>"
                        x1="<?php echo esc_attr( $cutoff_percentages[ $i - 1 ] ); ?>%"
                        x2="<?php echo esc_attr( $cutoff_percentages[ $i - 1 ] + 0.1 ); ?>%"
                    />
                <?php endfor; ?>
            </defs>
        </svg>

        <!-- Icon Container -->
        <div style="display: flex; position: relative; justify-content: <?php echo esc_attr( $css_justify ); ?>; gap: <?php echo esc_attr( $icon_gap ); ?>;">
            <div class="easy-icon-wrapper" style="gap: <?php echo esc_attr( $icon_gap ); ?>;">
                <?php 
                for ( $i = 0; $i < min( 100, $repeat ); $i++ ) :
                    $icon_fill = $partial_fill - $i;
                    if ( $icon_fill >= 1 ) {
                        $fill_state = [ 'type' => 'full', 'percentage' => 100 ];
                    } elseif ( $icon_fill <= 0 ) {
                        $fill_state = [ 'type' => 'empty', 'percentage' => 0 ];
                    } else {
                        $fill_state = [ 'type' => 'partial', 'percentage' => $icon_fill * 100 ];
                    }

                    if ( $fill_state['type'] === 'full' ) {
                        $icon_fill_color = $partial_color;
                    } elseif ( $fill_state['type'] === 'partial' ) {
                        $partial_step    = round( $fill_state['percentage'] / 10 ) * 10;
                        $icon_fill_color = "url(#partialFill-{$partial_step}-{$unique_id})";
                    } else {
                        $icon_fill_color = $fill_color;
                    }
                    ?>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="<?php echo esc_attr( $view_box ); ?>"
                        height="<?php echo esc_attr( $icon_size ); ?>"
                        style="display: block; overflow: visible;"
                        preserveAspectRatio="xMidYMid meet"
                        class="easy-icon-svg"
                        data-index="<?php echo esc_attr( $i ); ?>"
                    >
                        <use
                            href="#<?php echo esc_attr( $icon_path_id ); ?>"
                            fill="<?php echo esc_attr( $icon_fill_color ); ?>"
                            fill-rule="evenodd"
                            <?php if ( $stroke_width > 0 ) : ?>
                            stroke="<?php echo esc_attr( $stroke_color ); ?>"
                            stroke-width="<?php echo esc_attr( $stroke_width ); ?>"
                            <?php endif; ?>
                            clip-path="url(#<?php echo esc_attr( $clip_path_id ); ?>)"
                        />
                    </svg>
                <?php endfor; ?>
            </div>
            <!-- RateMe Button -->
            <?php if ( $enable_rating ) : ?>
                <div class="wp-block-button easy-icon-rate-button">
                    <a class="wp-block-button__link wp-element-button">
                        <span class="easy-icon-rate-button-text"></span>
                        <span class="easy-icon-rate-button-value"></span>
                    </a>
                </div>
            <?php endif; ?>
            <?php if ( $display_as_text ) : ?>
                <div class="easy-icon-display-text">
                    <?php
                    $display_text = @sprintf($display_format, $partial_fill, $repeat);
                    if ($display_text === false) {
                        echo esc_html__('Invalid display format', 'easy-architect');
                    } else {
                        echo esc_html($display_text);
                    }
                    ?>
                </div>
            <?php endif; ?> 
        </div>
        
    </div>

<?php
})();