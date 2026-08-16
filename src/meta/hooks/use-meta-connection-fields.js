import { useSelect, select } from '@wordpress/data';
import { STORE_KEY } from '../store/meta-fields-store';

export function useMetaConnectionFields(metaField, metaFieldType, context) {
    const postType = context?.postType || select('core/editor').getCurrentPostType();
    
    const compatibleFields = useSelect(
        (select) => select(STORE_KEY).getMetaFields(postType, metaFieldType) || [],
        [postType, metaFieldType]
    );
    
    const isConnected = !!metaField;
    const connectedField = compatibleFields.find(field => field.meta_key === metaField);
    const hasConnectionError = isConnected && !connectedField;
    const isDisabled = !compatibleFields.length && !isConnected;
    
    return {
        compatibleFields,
        isConnected,
        connectedField,
        hasConnectionError,
        isDisabled,
    };
}
