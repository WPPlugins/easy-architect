<?php
if (!defined('ABSPATH')) {
    exit;
}


(function() use ($attributes, $block) {

    /**
     * Recursively set context on a block and all its inner blocks
     */
    $set_block_context_recursive = function($block, $context) use (&$set_block_context_recursive) {
        // Set context on this block
        $block->context = array_merge($block->context ?? [], $context);
        
        // Recursively set context on all inner blocks
        if (!empty($block->inner_blocks)) {
            foreach ($block->inner_blocks as $inner_block) {
                $set_block_context_recursive($inner_block, $context);
            }
        }
    };

    // Extract imageId first prio parent context - second prio if connection meta_value - third prio attribute
    $imageId = $block->context['imageId'] ?? null;

    if (is_null($imageId)) {
        $imageId_meta_key = $attributes['metadata']['bindings']['imageId']['args']['key'] ?? null;
        if ($imageId_meta_key) {
            $imageId =(int)get_post_meta( get_the_ID(), $imageId_meta_key, true ) ?? null;
        }
        if (is_null($imageId)) {
            $imageId = $attributes['imageId'] ?? null;
        }
    }

    if (is_null($imageId)) {
        return;
    }

    $wrapper_attributes = get_block_wrapper_attributes();
    $image_context = array_merge($block->context, ['imageId' => $imageId ]);

    // RENDER
    $output = '<figure ' . $wrapper_attributes . '>';
        foreach ($block->inner_blocks as $inner_block) {
            $set_block_context_recursive($inner_block, $image_context);
            $output .= $inner_block->render();
        }
    $output .= '</figure>';

    echo $output; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is already escaped.

})();