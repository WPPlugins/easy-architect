import { __ } from '@wordpress/i18n';
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { registerPlugin } from '@wordpress/plugins';
import { InspectorControls } from '@wordpress/block-editor';
import { BaseControl, Flex, Button } from '@wordpress/components';
import { useSelect, select } from '@wordpress/data';
import { useEffect } from '@wordpress/element';
import { link, linkOff } from '@wordpress/icons';

/* Internal Dependencies */

import { useImageData } from '../utils';
import './editor.scss';

/**
 * Add eaarImageId attribute to post-featured-image blocks.
 * Allows storing the resolved attachment ID on the block for downstream HOCs.
 *
 * @since 1.2.2
 * @param {Object} settings Block type settings.
 * @returns {Object} Enhanced settings with eaarImageId attribute.
 */
function addEAARImageSupportAttributes( settings, name ) {
    if ( name === 'core/image' ) {
        settings.attributes = {
            ...settings.attributes,
            eaarUseObjectPosition: {
                type: 'boolean',
                default: true,
            },
        };
    }

    if ( name === 'core/post-featured-image' ) {
        settings.attributes = {
            ...settings.attributes,
            eaarImageId: {
                type: 'number',
            },
        };
    }

    return settings;
}

addFilter(
    'blocks.registerBlockType',
    'easy-architect/add-eaar-object-position-support',
    addEAARImageSupportAttributes
);

/**
 * BlockEdit HOC: Resolves attachment ID for core/post-featured-image blocks.
 * - Resolves from block context (postId/postType) or edited post.
 * Stores resolved ID in block attribute eaarImageId for downstream HOCs to use.
 *
 * @since 1.2.2
 * @param {Object} BlockEdit The original BlockEdit component.
 * @returns {Function} Enhanced BlockEdit component that resolves and stores attachment ID.
 */
const withEAARResolveImageId = createHigherOrderComponent(
    (BlockEdit) => {
        return (props) => {
            const { name, attributes, setAttributes, context } = props;
            if ( name !== 'core/post-featured-image' ) {
                return <BlockEdit {...props} />;
            }

            let attachmentId;
            const postId   = context?.postId;
            const postType = context?.postType || 'post';

            if ( postId ) {
                const entity = select('core').getEditedEntityRecord( 'postType', postType, postId );
                attachmentId = entity?.featured_media;
            }

            // Only update if changed (VERY important)
            if (
                attachmentId &&
                attributes.eaarImageId !== attachmentId
            ) {
                setAttributes({ eaarImageId: attachmentId });
            }
            return <BlockEdit {...props} />;
        };
    },
    'withEAARResolveImageId'
);

addFilter(
    'editor.BlockEdit',
    'easy-architect/resolve-eaar-image-id',
    withEAARResolveImageId
);

/**
 * HOC: Adds an Advanced panel toggle to opt in/out of using object-position.
 *
 * Applies to:
 * - core/image
 * - core/post-featured-image
 *
 * Writes to the eaarUseObjectPosition attribute (boolean) and leaves other blocks untouched.
 *
 * @since 1.2.2
 * @param {WPComponent} BlockEdit Base BlockEdit component.
 * @return {WPComponent} Enhanced BlockEdit with InspectorControls toggle.
 */
const withOptInOutControls = createHigherOrderComponent((BlockEdit) => {
    return (props) => {
        const { attributes, setAttributes, name } = props;
        
        if ( name !== 'core/image' ) {
            return <BlockEdit {...props} />;
        }
        const { eaarUseObjectPosition } = attributes;

        return (
            <>
                <BlockEdit {...props} />
                <InspectorControls group="advanced">
                    <BaseControl
                        label={__('Object Position', 'easy-architect')}
                        help={__('Use the object position set on the media item for this block.', 'easy-architect')}
                        __nextHasNoMarginBottom
                    >
                        <Flex gap={2} justify="flex-start">
                            <Button
                                icon={eaarUseObjectPosition ? link : linkOff}
                                label={
                                    eaarUseObjectPosition
                                        ? __('Disable object position', 'easy-architect')
                                        : __('Enable object position', 'easy-architect')
                                }
                                showTooltip
                                variant={eaarUseObjectPosition ? 'primary' : 'secondary'}
                                onClick={() =>
                                    setAttributes({
                                        eaarUseObjectPosition: !eaarUseObjectPosition,
                                    })
                                }
                            />
                        </Flex>
                    </BaseControl>

                </InspectorControls>
            </>
        );
    };
}, 'withOptInOutControls');

addFilter(
    'editor.BlockEdit',
    'easy-architect/with-opt-in-out-controls',
    withOptInOutControls
);

/**
 * BlockListBlock HOC: Applies object-position CSS variable to image block wrappers.
 *
 * Reads the eaarImageId attribute (resolved by withEAARResolveImageId), fetches image meta,
 * and sets the --eaar-object-position CSS variable on the block wrapper for use in editor styles.
 *
 * @since 1.2.2
 * @param {Object} BlockListBlock The original BlockListBlock component.
 * @returns {Function} Enhanced BlockListBlock component with CSS variable applied.
 */
const withEAARObjectPositionVar = createHigherOrderComponent(
    (BlockListBlock) => {
        return (props) => {
            const { name, attributes } = props;
            const supportedBlocks = [
                'core/image',
                'core/post-featured-image',
            ];

            if ( ! supportedBlocks.includes( name ) ) {
                return <BlockListBlock {...props} />;
            }
            
            const attachmentId = name === 'core/image' ? attributes?.id : attributes?.eaarImageId
            if ( ! attachmentId ) {
                return <BlockListBlock {...props} />;
            }

            const { eaarUseObjectPosition = true } = attributes;
            if ( ! eaarUseObjectPosition ) {
                return <BlockListBlock {...props} />;
            }
            
            const { imageData } = useImageData( attachmentId );
            const objectPosition =
                imageData?.meta?.eaar_object_position || 'center center';

            return (
                <BlockListBlock
                    {...props}
                    wrapperProps={{
                        ...props.wrapperProps,
                        style: {
                            ...props.wrapperProps?.style,
                            '--eaar-object-position': objectPosition,
                        },
                    }}
                />
            );
        };
    },
    'withEAARObjectPositionVar'
);

addFilter(
    'editor.BlockListBlock',
    'easy-architect/with-eaar-object-position-var',
    withEAARObjectPositionVar
);


/**
 * Plugin component: Sets object-position CSS variable for the post Featured Image panel.
 *
 * Listens to the edited post's featured_media attribute and applies the --eaar-featured-object-position
 * CSS variable to the document body, allowing editor styles to target the featured image preview.
 *
 * @since 1.2.2
 * @returns {null} Render prop (no JSX output, only side effects).
 */
const FeaturedImageObjectPositionVar = () => {
    const featuredId = useSelect(
        (select) => select('core/editor').getEditedPostAttribute('featured_media'),
        []
    );

    const { imageData } = useImageData(featuredId);
    const objectPosition = imageData?.meta?.eaar_object_position || 'center center';

    useEffect(() => {
        const root = document.body;
        if (!root) return;
        root.style.setProperty('--eaar-featured-object-position', objectPosition);
        return () => root.style.removeProperty('--eaar-featured-object-position');
    }, [objectPosition]);

    return null;
};

registerPlugin('easy-architect-featured-object-position', {
    render: FeaturedImageObjectPositionVar,
});