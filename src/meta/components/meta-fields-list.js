import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import { useEntityProp } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';

/* intern dependencies */
import {
    EasyImageSelect,
    EasyDateTimeSelect,
    EasyTextControl,
    EasyNumberControl
} from './';

import { STORE_KEY } from '../store/meta-fields-store';

export default function MetaFieldsList() {

    const postType = useSelect(
        (select) => select('core/editor').getCurrentPostType(),
        []
    );
    const metaFields = useSelect(
        (select) => select(STORE_KEY).getMetaFields(postType),
        [postType]
    );

    // Get and set meta values for the current post type
    const [meta, setMeta] = useEntityProp('postType', postType, 'meta');
    const [metaInputs, setMetaInputs] = useState(<></>);

    const typeComponentMap = {
        text: EasyTextControl,
        number: EasyNumberControl,
        datetime: EasyDateTimeSelect,
        image: EasyImageSelect,
        // ...add more as needed
    };

    const getComponentProps = (element) => {
        const baseProps = {
            metaKeyController: element.meta_key,
            label: element.label || element.meta_key,
            value: meta[element.meta_key],
            onChange: (newValue) => setMeta({ ...meta, [element.meta_key]: newValue })
        };
        if (['datetime'].includes(element.type)) {
            return { ...baseProps, mode: element.type };
        }
        return baseProps;
    };

    // Update metaInputs when metaFields or meta changes
    useEffect(() => {
            const inputs = metaFields.map(element => {
            const Component = typeComponentMap[element.type] || EasyTextControl;
            return <Component key={element.meta_key} {...getComponentProps(element)} />;
        });
        setMetaInputs(inputs);
    }, [metaFields, meta]);

    return (
        <>
            {metaInputs}
        </>
    );
}
