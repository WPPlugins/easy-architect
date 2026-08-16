import { __ } from '@wordpress/i18n';
import { STORE_KEY } from './meta-fields-store';
import { dispatch } from '@wordpress/data';

export function fetchStoreData() {
    wp.apiFetch({ url: '/wp-json/eaar/v1/meta-editor-data' })
        .then((response) => {
            if (response && (response.code || response.message)) {
                dispatch('core/notices').createErrorNotice(
                    response.message || __('Unknown error loading meta fields.', 'easy-architect'),
                    { type: 'snackbar' }
                );
                return;
            }
            const { metaFields, availableTypes } = response;
            dispatch(STORE_KEY).setMetaFields(metaFields);
            dispatch(STORE_KEY).setAvailableTypes(availableTypes);
        })
        .catch((error) => {
            dispatch('core/notices').createErrorNotice(
                error.message || __('Failed to load meta fields.', 'easy-architect'),
                { type: 'snackbar' }
            );
        });
}