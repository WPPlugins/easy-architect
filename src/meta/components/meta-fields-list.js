import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import { useEntityProp } from '@wordpress/core-data';

/* intern dependencies */
import {
    ImageSelect,
    DateTimeSelect,
    EasyTextControl,
    EasyTimeSelect
} from './';

export default function MetaFieldsList({ metaFields, postType }) {

    // Get and set meta values for the current post type
    const [meta, setMeta] = useEntityProp('postType', postType, 'meta');
    const [metaInputs, setMetaInputs] = useState(<></>);

    const typeComponentMap = {
        text: EasyTextControl,
        datetime: DateTimeSelect,
        date: DateTimeSelect,
        time: EasyTimeSelect,
        image: ImageSelect,
        // ...add more as needed
    };

    const getComponentProps = (element) => {
        const baseProps = {
            label: element.label || element.meta_key,
            value: meta[element.meta_key],
            onChange: (newValue) => setMeta({ ...meta, [element.meta_key]: newValue }),
        };
        if (['datetime', 'date'].includes(element.type)) {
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
