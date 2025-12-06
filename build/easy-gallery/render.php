<?php
if (!defined('ABSPATH')) {
    exit;
}

(function() use ($attributes, $block) {
    $imageIds = $attributes['imageIds'] ?? null;

    /* === RESOLVE FINAL IMAGE IDS FROM METADATA BINDING === */
    $imageIds_meta_key = $attributes['metadata']['bindings']['imageIds']['args']['key'] ?? '';
    if ( $imageIds_meta_key ) {
        $imageIds = get_post_meta( get_the_ID(), $imageIds_meta_key, true ) ?: null;
    }

    if (is_null($imageIds)) {
        return;
    }

    // RENDER
    $wrapper_attributes = get_block_wrapper_attributes();

    $output = '<div ' . $wrapper_attributes . '>';
    foreach ($imageIds as $imageId) {
        $context = array_merge( $block->context ?? [], [ 'imageId' => $imageId ] );
        foreach ($block->inner_blocks as $inner_block) {
            $inner_block->context = array_merge($inner_block->context ?? [], $context);
            $output .= $inner_block->render();
        }
    }
    $output .= '</div>';

    echo $output; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Output contains pre-escaped content from get_block_wrapper_attributes() and inner block render() methods.
})();
