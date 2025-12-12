<?php
/**
 * EAAR_Visibility
 * Adds server-side visibility attributes and classes so responsive visibility
 * works on dynamic blocks in addition to static ones.
 *
 * @package Easy_Architect
 */

class EAAR_Visibility {

    /**
     * Default visibility attributes added to every block.
     *
     * @var array<string, bool>
     */
    private array $visibility_attributes = [
        'visibilityMobile'  => true,
        'visibilityTablet'  => true,
        'visibilityDesktop' => true,
    ];

    public function __construct() {
        add_filter('register_block_type_args', [$this, 'register_visibility_attributes']);
        add_filter('render_block_data', [$this, 'add_visibility_classnames'], 10, 2);
    }

    /**
     * Ensure the visibility attributes exist on the server so dynamic blocks
     * keep the values saved in the editor.
     */
    public function register_visibility_attributes(array $args): array {
        $args['attributes'] = $args['attributes'] ?? [];

        foreach ($this->visibility_attributes as $attribute => $default) {
            if (isset($args['attributes'][$attribute])) {
                continue;
            }

            $args['attributes'][$attribute] = [
                'type'    => 'boolean',
                'default' => $default,
            ];
        }

        return $args;
    }

    /**
     * Append the hide/show classes to block attributes before rendering so
     * server-rendered blocks (navigation, site title, etc.) carry them too.
     */
    public function add_visibility_classnames(array $parsed_block, array $source_block = null): array {
        if (!isset($parsed_block['attrs'])) {
            return $parsed_block;
        }

        $attributes = $parsed_block['attrs'];
        $visibility_classes = [];

        if (array_key_exists('visibilityMobile', $attributes) && $attributes['visibilityMobile'] === false) {
            $visibility_classes[] = 'ea-hide-mobile';
        }
        if (array_key_exists('visibilityTablet', $attributes) && $attributes['visibilityTablet'] === false) {
            $visibility_classes[] = 'ea-hide-tablet';
        }
        if (array_key_exists('visibilityDesktop', $attributes) && $attributes['visibilityDesktop'] === false) {
            $visibility_classes[] = 'ea-hide-desktop';
        }

        if (empty($visibility_classes)) {
            return $parsed_block;
        }

        $parsed_block['attrs']['className'] = isset($attributes['className']) && $attributes['className']
            ? trim($attributes['className'] . ' ' . implode(' ', $visibility_classes))
            : implode(' ', $visibility_classes);

        return $parsed_block;
    }
}
