/* --- WordPress Core Imports --- */
import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InnerBlocks,
    BlockControls,
    InspectorControls,
    __experimentalImageURLInputUI as ImageURLInputUI,
    store as blockEditorStore,
} from '@wordpress/block-editor';
import {
    Spinner,
    Placeholder,
    __experimentalToolsPanel as ToolsPanel,
    ToolbarButton,
} from '@wordpress/components';
import { overlayText, image as icon } from '@wordpress/icons';
import { createBlock } from '@wordpress/blocks';
import { useSelect, useDispatch } from '@wordpress/data';

// Internal Dependencies
import { useImageData } from '../utils';
import {
    AspectRatioControl,
    ObjectPositionControl,
    LightboxOptionsControl
 } from './components';

/**
 * Edit component for the ImageDisplay block
 */
export default function Edit({ attributes, setAttributes, context, clientId, ...props }) {
    const {
        aspectRatio,
        objectPosition,
        linkData,
        lightboxOptions,
    } = attributes;

    const { imageId } = context;
    const { imageData, isLoading, error } = useImageData(imageId);

    const { insertBlock, removeBlock } = useDispatch(blockEditorStore);
    
    // Get overlay block if it exists
    const overlayBlock = useSelect(
        (select) => {
            const innerBlocks = select(blockEditorStore).getBlocks(clientId);
            return innerBlocks.find(block => block.name === 'easy-architect/overlay-container');
        },
        [clientId]
    );

    const hasOverlay = !!overlayBlock;
    
    const toggleOverlay = () => {
        if (hasOverlay) {
            removeBlock(overlayBlock.clientId);
        } else {
            const newOverlayBlock = createBlock('easy-architect/overlay-container', {}, [
                createBlock('easy-architect/image-caption', { className: "is-style-overlay" })
            ]);
            insertBlock(newOverlayBlock, 0, clientId);
        }
    };
    
    // Block props for the wrapper div (handles layout)
    const blockProps = useBlockProps({
        style: {
            ...(aspectRatio && { aspectRatio: `${aspectRatio.w} / ${aspectRatio.h}` }),
            overflow: 'hidden',
            position: 'relative',
            containerType: 'inline-size'
        }
    });

    /* === BUILD RESPONSIVE IMAGE ATTRIBUTES === */
    
    // Use 'large' size as default (1024px), fallback to 'full'
    const defaultSize = imageData?.media_details?.sizes?.large || imageData?.media_details?.sizes?.full;
    const src = defaultSize?.source_url || imageData?.source_url;
    const width = defaultSize?.width || imageData?.media_details?.width;
    const height = defaultSize?.height || imageData?.media_details?.height;
    
    const srcset = Object.entries(imageData?.media_details?.sizes || {})
    .filter(([key]) => key !== 'thumbnail')  // Exclude thumbnail
    .map(([, size]) => `${size.source_url} ${size.width}w`)
    .join(', ');
    
    // Responsive sizes attribute (similar to WordPress core)
    const sizes = 'auto';// `(max-width: ${width}px) 100vw, ${width}px`;

    // Use 'medium' size (300px) for ObjectPositionControl
    const mediumSize = imageData?.media_details?.sizes?.medium;
    const mediumSrc = mediumSize?.source_url || imageData?.source_url;

    const displayObjectPosition = (objectPosition)
        ? `${objectPosition.x * 100}% ${objectPosition.y * 100}%`
        : imageData?.meta?.eaar_object_position || '50% 50%';

    const resetAll = () => {
        setAttributes({
            aspectRatio: undefined,
            lightboxOptions: undefined,
            objectPosition: undefined,
        });
    }

    return (
        <>
            <BlockControls group="block">
                <ImageURLInputUI
                    url={linkData?.href || ''}
                    onChangeUrl={newLinkData => setAttributes({ linkData: { ...linkData, ...newLinkData } })}
                    linkDestination={linkData?.linkDestination}
                    mediaUrl={imageData?.source_url}
                    mediaLink={linkData?.imageLink}
                    linkTarget={linkData?.linkTarget}
                    linkClass={linkData?.linkClass}
                    rel={linkData?.rel}
                    showLightboxSetting={true}
                    lightboxEnabled={!!lightboxOptions || false}
                    onSetLightbox={(value) => value
                        ? setAttributes({ lightboxOptions: { source: 'caption', customCaption: '', captionAlignment: 'bottom left' } })
                        : setAttributes({ lightboxOptions: undefined })}
                />
                <ToolbarButton
                    icon={overlayText}
                    label={hasOverlay ? __('Remove Overlay', 'easy-architect') : __('Add Overlay', 'easy-architect')}
                    onClick={toggleOverlay}
                    isPressed={hasOverlay}
                />
            </BlockControls>
            <InspectorControls>
                <ToolsPanel
                    label={__('Utilities', 'easy-architect')}
                    resetAll={resetAll}
                    dropdownMenuProps={{ popoverProps: { placement: 'left-start', offset: 259 }}}
                >
                    <AspectRatioControl
                        aspectRatio={aspectRatio}
                        setAspectRatio={(value) => setAttributes({ aspectRatio: value })}
                    />
                    <LightboxOptionsControl
                        lightboxOptions={lightboxOptions}
                        setLightboxOptions={(value) => setAttributes({ lightboxOptions: value })}
                        imageData={imageData}
                    />
                    <ObjectPositionControl
                        objectPosition={objectPosition}
                        setObjectPosition={(value) => setAttributes({ objectPosition: value })}
                        mediumSrc={mediumSrc}
                    />
                </ToolsPanel>
            </InspectorControls>
            <div {...blockProps}>
                {isLoading ? (
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '100%',
                        width: '100%'
                    }}>
                        <Spinner />
                    </div>
                ) : imageData ? (
                    <img 
                        loading="lazy"
                        decoding="async"
                        src={src}
                        alt={imageData?.alt_text || ''}
                        width={width}
                        height={height}
                        srcSet={srcset}
                        sizes={sizes}
                        style={{
                            width: '100%',
                            height: '100%',
                            display: 'block',
                            objectFit: 'cover',
                            objectPosition: displayObjectPosition
                        }}
                    />
                ) : (
                    <Placeholder
                        icon={icon}
                        label={__('Easy Image', 'easy-architect')}
                        instructions={error
                            ? __('Error loading image.', 'easy-architect')
                            : __('Select image in the sidebar.', 'easy-architect')
                        }
                    />
                )}
                <InnerBlocks 
                    allowedBlocks={["easy-architect/overlay-container"]}
                    renderAppender={false}
                />
            </div>
        </>
    );
}