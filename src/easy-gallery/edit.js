/* --- WordPress Core Imports --- */
import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import {
    useBlockProps,
    useInnerBlocksProps,
    InspectorControls,
    BlockContextProvider,
    __experimentalUseBlockPreview as useBlockPreview,
    store as blockEditorStore,
    InnerBlocks
} from '@wordpress/block-editor';
import {
    PanelBody,
} from '@wordpress/components';
import { Button, Placeholder } from '@wordpress/components';
import { background, image as icon } from '@wordpress/icons';
import { createBlock } from '@wordpress/blocks';
import { useSelect, useDispatch } from '@wordpress/data';
import clsx from 'clsx';

// Internal Dependencies
import { EasyConnectionController } from '../meta/components';

const TEMPLATE = [
    ['easy-architect/easy-image', {}, [
        ['easy-architect/image-display', {
            aspectRatio: { w: 1, h: 1 },
            lightboxOptions: { source: 'caption', customCaption: '', captionAlignment: 'bottom left' }
        }]
    ]]
];

function InnerBlocksPreview({ blocks, onClick, style }) {
    const blockPreview = useBlockPreview({ blocks });
    return (
        <div
            {...blockPreview}
            onClick={onClick}
            style={style}
        />
    );
}

export default function Edit({ attributes, setAttributes, connections, clientId }) {
    const { imageIds } = connections;
    const blocks = useSelect((select) => select(blockEditorStore).getBlocks(clientId));
    const { insertBlock } = useDispatch(blockEditorStore);
    const [activeBlockIndex, setActiveBlockIndex] = useState(0);
    
    const blockProps = useBlockProps({
        renderAppender: false
    });
    
    const { children, ...innerBlocksProps } = useInnerBlocksProps(
		{ className: clsx( 'easy-architect-easy-gallery-item' ) },
        {
            template: TEMPLATE,
            renderAppender: false
         }
	);
    
    const hasInnerBlocks = blocks.length > 0;
    const hasImages = imageIds.value.length > 0;
    if (!hasImages) {
        imageIds.value = [0, 0, 0, 0, 0, 0];
    }

    useEffect(() => {
        setActiveBlockIndex(0)
    }, [hasImages]);

    const addImage = () => {
        const newImageBlock = createBlock('easy-architect/easy-image', {}, [
            createBlock('easy-architect/image-display', {
                aspectRatio: { w: 1, h: 1 },
                lightboxOptions: { source: 'caption', customCaption: '', captionAlignment: 'bottom left' }
            })
        ]);
        insertBlock(newImageBlock, 0, clientId);
    }

    return (
        <>
            <div {...blockProps}>
                <div {...innerBlocksProps}>
                    {imageIds.value.map(
                        (id, index) => (
                            <BlockContextProvider
                                key={`${id}-${index}`}
                                value={{ imageId: id }}
                            >
                                { index === activeBlockIndex && (
                                    <div>{children}</div>
                                )}
                                <InnerBlocksPreview
                                    blocks={blocks}
                                    onClick={() => setActiveBlockIndex(index)}
                                    style={{
                                        cursor: 'pointer',
                                        display: index === activeBlockIndex ? 'none' : undefined,
                                        backgroundColor: 'rgba(0,0,128,0.1)'
                                    }}
                                />
                            </BlockContextProvider>
                        )
                    )}
                </div>

                {!hasInnerBlocks && (
                    <Placeholder 
                        icon={icon}
                        label={__('Easy Gallery', 'easy-architect')}
                        instructions={__('Create an Easy Image Block as a template.', 'easy-architect')}
                    >
                        <Button variant="primary" onClick={addImage}>{ __('Add template', 'easy-architect') }</Button>
                    </Placeholder>
                )}
            </div>

            <InspectorControls>
                <PanelBody title={__('Images', 'easy-architect')}>
                    <EasyConnectionController
                        label={__('Image Selection', 'easy-architect')}
                        value={imageIds.value}
                        onChange={(value) => { 
                            setAttributes({ imageIds: value }); 
                            setActiveBlockIndex(0); 
                        }}
                        connection={imageIds}
                    />
                </PanelBody>
            </InspectorControls>
        </>
    );
}
