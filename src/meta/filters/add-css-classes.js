import { addFilter } from '@wordpress/hooks';

const META_BINDABLE_CORE_BLOCKS = [
    'core/paragraph',
    'core/heading',
];

/**
 * Add custom CSS classes to blocks on save:
 * - Adds "is-meta-empty-hide" to group blocks with the toggle enabled.
 * - Adds "easy-architect-meta" to blocks with a metadata attribute.
 *
 * @param {Object} props Block props.
 * @param {Object} element Block element.
 * @param {Object} attributes Block attributes.
 * @returns {Object} Modified props.
 */
function addClasses(props, element, attributes) {
    // Add class if group block has "hide if meta empty" enabled.
    if (element.name === 'core/group' && attributes.isMetaEmptyHide) {
        let cssClasses = props.className?.split(' ') ?? [];
        if (!cssClasses.includes('is-meta-empty-hide')) {
            cssClasses.push('is-meta-empty-hide');
        }
        return { ...props, className: cssClasses.join(' ') };
    }

    // Only proceed for meta-bindable core blocks
    if (!META_BINDABLE_CORE_BLOCKS.includes(element.name)) {
        return props;
    }

    // Add class if block has metadata attribute.
    if (attributes.metadata) {
        let cssClasses = props.className?.split(' ') ?? [];
        if (!cssClasses.includes('easy-architect-meta')) {
            cssClasses.push('easy-architect-meta');
        }
        return { ...props, className: cssClasses.join(' ') };
    }

    return props;
}

// Add the extra CSS classes on block save.
addFilter(
    'blocks.getSaveContent.extraProps',
    'easy-architect/add-classes',
    addClasses
);
