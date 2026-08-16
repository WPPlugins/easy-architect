import { addFilter } from '@wordpress/hooks';

/**
 * Enhance the core/group block to add the isMetaEmptyHide attribute.
 * This allows toggling "Hide Group if Meta is empty" in the sidebar.
 *
 * @param {Object} settings Block settings.
 * @param {string} name Block name.
 * @returns {Object} Modified block settings.
 */
function enhanceGroupBlock(settings, name) {
    if (name !== 'core/group') {
        return settings;
    }

    return {
        ...settings,
        attributes: {
            ...settings.attributes,
            isMetaEmptyHide: {
                type: "boolean",
                default: false
            }
        },
    };
}

// Add the attribute to the group block registration.
addFilter(
    'blocks.registerBlockType',
    'easy-architect/enhance-group-block',
    enhanceGroupBlock
);
