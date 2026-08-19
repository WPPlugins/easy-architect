import { __ } from '@wordpress/i18n';
import { registerPlugin } from '@wordpress/plugins';
import { select } from '@wordpress/data';

import './editor.scss';
import './style.scss';
/**
 * Internal dependencies
*/
import MetaPlugin from './meta-plugin';
import './filters'; // Registers all filters
import { fetchStoreData } from './store/fetch-store-data';

// Load all Data for the Store
fetchStoreData();

/**
 * Register the sidebar plugin for managing custom meta fields.
 */
registerPlugin('easy-architect-meta-box', {
    icon: 'tag',
    render: ConditionalMetaPlugin,
});


/**
 * Conditional wrapper component that only renders for supported post types.
 */
function ConditionalMetaPlugin() {
    const supportsCustomFields = isPostTypeSupportsCustomFields();
    // Don't render anything if post type doesn't support custom fields
    if (!supportsCustomFields) {
        return null;
    }
    // Return MetaPlugin
    return <MetaPlugin />;
}

/**
 * Check if current post type supports meta functionality and is .
 */
function isPostTypeSupportsCustomFields() {
    const postType = select('core/editor').getCurrentPostType();
    /* if (postType === 'page') {
        return false;
    } */

    const postTypeObject = select('core').getPostType(postType);
    if (!postTypeObject) {
        return false;
    }
    // Must show UI in admin (viewable is the REST equivalent of show_ui)
    if (!postTypeObject.viewable) {
        return false;
    }
    // Fix: supports is an object, not an array
    // Check if 'custom-fields' is a key in the supports object
    if (!postTypeObject.supports || !postTypeObject.supports['custom-fields']) {
        return false;
    }
    // Must show in REST API (rest_base indicates show_in_rest)
    if (!postTypeObject.rest_base) {
        return false;
    }
    return true;
}
