import { useEffect, useRef } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import { useEntityProp } from '@wordpress/core-data';

/**
 * HOC: Enables dynamic meta binding for the core/image block's 'id' attribute.
 * Keeps the block's image attributes in sync with the meta field.
 */
const withImageBlockIdBinding = createHigherOrderComponent((BlockEdit) => {
    return (props) => {
        if (props.name !== 'core/image') {
            return <BlockEdit {...props} />;
        }

        const { postType, postId } = props.context || {};
        const metaKey = props.attributes?.metadata?.bindings?.id?.args?.key;
        const [meta] = useEntityProp('postType', postType, 'meta', postId);

        // Only use a valid numeric ID, otherwise null
        const metaValue = metaKey && meta ? meta[metaKey] : undefined;
        const boundId = (typeof metaValue === 'number' && Number.isFinite(metaValue) && metaValue > 0)
            ? metaValue
            : null;

        const { url } = props.attributes;
        const { setAttributes } = props;

        // Fetch the image object if boundId is valid
        const image = useSelect(
            (select) => (boundId ? select('core').getMedia(boundId) : null),
            [boundId]
        );

        // Utility to extract relevant image props
        const pickRelevantMediaFiles = (image, size) => {
            if (!image) return {};
            const { alt, id, link, caption, sizes, media_details, source_url } = image;
            return {
                alt,
                id,
                link,
                caption: typeof caption === 'object'
                    ? caption.raw || caption.rendered || ''
                    : caption,
                url: sizes?.[size]?.url || media_details?.sizes?.[size]?.source_url || source_url,
            };
        };

        useEffect(() => {
            // Only touch attributes if this block is actually bound to a meta field
            if (metaKey && props.attributes?.metadata?.bindings?.id?.args?.key === metaKey) {
                if (!boundId) {
                    // Only clear if this was previously set by meta binding
                    setAttributes({
                        id: undefined,
                        url: undefined,
                        alt: undefined,
                        caption: undefined,
                        title: undefined,
                    });
                    return;
                }

                if (image && url !== image.source_url) {
                    const sizeSlug = props.attributes.sizeSlug || 'large';
                    let mediaAttributes = pickRelevantMediaFiles(image, sizeSlug);

                    // Normalize newlines in caption to <br>
                    if (
                        typeof mediaAttributes.caption === 'string' &&
                        mediaAttributes.caption.includes('\n')
                    ) {
                        mediaAttributes.caption = mediaAttributes.caption.replace(/\n/g, '<br>');
                    }

                    setAttributes({
                        ...mediaAttributes,
                        id: boundId,
                        sizeSlug,
                    });
                }
            }
        }, [boundId, image]);

        return <BlockEdit {...props} />;
    };
}, 'withImageBlockIdBinding');

addFilter(
    'editor.BlockEdit',
    'easy-architect/with-image-block-id-binding',
    withImageBlockIdBinding
);
