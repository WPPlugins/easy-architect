import { useEffect, useState } from '@wordpress/element';
import { useSelect, select } from '@wordpress/data';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { useEntityProp } from '@wordpress/core-data';
import { STORE_KEY } from '../store/meta-fields-store';

// Return meta_key if bindingKey === ArchitectMetaKey and type 'image', otherwise false
const isBindingKeyArchitectMetaKey = (props) => {
    const metaFields = select(STORE_KEY).getMetaFields();
    const bindingKey = props?.attributes?.metadata?.bindings?.id?.args?.key;
    if (bindingKey && metaFields.length > 0) {
        const metaField = metaFields.find(
            (field) => field.meta_key === bindingKey && field.type === 'image'
        );
        if (metaField) {
            return bindingKey;
        }
    }
    return false;
};

// Utility to extract relevant image props
const getRelevantMediaAttributes = (image, size) => {
    if (!image) return {};
    const { alt, id, link, caption, sizes, media_details, source_url } = image;
    return {
        alt,
        id,
        link,
        caption:
            typeof caption === 'object'
                ? caption.raw || caption.rendered || ''
                : caption,
        url:
            sizes?.[size]?.url ||
            media_details?.sizes?.[size]?.source_url ||
            source_url,
    };
};

const withImageBlockIdBinding = createHigherOrderComponent((BlockEdit) => {
    return (props) => {
        // Only apply to core/image blocks
        if (props.name !== 'core/image') {
            return <BlockEdit {...props} />;
        }

        const { setAttributes } = props;
        const { postType, postId } = props.context || {};
        const [meta] = useEntityProp('postType', postType, 'meta', postId);
        const [id, setID] = useState(0);

        // Get the meta key for this block if it is a valid image meta field
        const metaKey = isBindingKeyArchitectMetaKey(props);

        // Sync the id state with the meta value for the bound meta key
        useEffect(() => {
            if (metaKey) {
                setID(meta[metaKey]);
            }
        }, [metaKey, meta[metaKey]]);

        // Fetch the image object if id is set
        const image = useSelect(
            (select) => (id ? select('core').getMedia(id) : undefined),
            [id]
        );

        // Sync block attributes with image or clear them if no image
        useEffect(() => {
            if (image) {
                const sizeSlug = props.attributes.sizeSlug || 'large';
                const mediaAttributes = getRelevantMediaAttributes(image, sizeSlug);

                // Normalize newlines in caption to <br>
                if (
                    typeof mediaAttributes.caption === 'string' &&
                    mediaAttributes.caption.includes('\n')
                ) {
                    mediaAttributes.caption = mediaAttributes.caption.replace(/\n/g, '<br>');
                }

                setAttributes({
                    ...mediaAttributes,
                    id: id,
                    sizeSlug,
                });
            } else {
                if (metaKey) {
                    // Clear attributes only if architect metaKey is bound and no image exists
                    setAttributes({
                        id: 0,
                        url: undefined,
                        alt: undefined,
                        caption: undefined,
                        title: undefined,
                    });
                }
            }
        }, [image]);

        return <BlockEdit {...props} />;
    };
}, 'withImageBlockIdBinding');

// Register the HOC as a block editor filter
addFilter(
    'editor.BlockEdit',
    'easy-architect/with-image-block-id-binding',
    withImageBlockIdBinding
);
