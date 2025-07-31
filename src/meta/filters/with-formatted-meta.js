import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { dateI18n, getSettings } from '@wordpress/date';
import { select } from '@wordpress/data';
import { STORE_KEY } from '../store/meta-fields-store';

// Return the type if it's a date/time/datetime meta binding, otherwise false
const getDateTimeMetaType = (props) => {
    const metaFields = select(STORE_KEY).getMetaFields() || [];
    const bindingKey = props.metadata?.bindings?.content?.args?.key;
    if (!bindingKey) return false;
    const metaField = metaFields.find(field => field.meta_key === bindingKey);
    if (metaField && ['date', 'time', 'datetime'].includes(metaField.type)) {
        return metaField.type;
    }
    return false;
};

const withFormattedMeta = createHigherOrderComponent((BlockEdit) => (props) => {
    if (
        ['core/paragraph', 'core/heading'].includes(props.name) &&
        props.attributes.content
    ) {
        const metaType = getDateTimeMetaType(props.attributes);
        if (metaType) {
            let format, content = props.attributes.content;
            if (metaType === 'date') {
                format = getSettings().formats.date;
            } else if (metaType === 'time') {
                format = getSettings().formats.time;
                // Prepend today's date if only time is present
                if (/^\d{2}:\d{2}(:\d{2})?$/.test(content)) {
                    const today = new Date().toISOString().split('T')[0];
                    content = `${today}T${content}`;
                }
            } else {
                // datetime
                format = `${getSettings().formats.date} ${getSettings().formats.time}`;
            }
            const formatted = dateI18n(format, content);
            return <BlockEdit {...props} attributes={{ ...props.attributes, content: formatted }} />;
        }
    }
    return <BlockEdit {...props} />;
}, 'withFormattedMeta');

addFilter(
    'editor.BlockEdit',
    'easy-architect/with-formatted-meta',
    withFormattedMeta
);