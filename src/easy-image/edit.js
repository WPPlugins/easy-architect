/* --- WordPress Core Imports --- */
import { __ } from '@wordpress/i18n';
import {
    InnerBlocks,
    useBlockProps,
    useInnerBlocksProps,
    InspectorControls,
    BlockContextProvider,
    store as blockEditorStore
} from '@wordpress/block-editor';
import { PanelBody, Placeholder, Button } from '@wordpress/components';
import { createBlock } from '@wordpress/blocks';
import { useSelect, useDispatch } from '@wordpress/data';
import { image as icon } from '@wordpress/icons';

// Internal Dependencies
import { EasyConnectionController } from '../meta/components';

export default function Edit({ clientId, setAttributes, connections, context }) {
    const { imageId } = connections;
    const displayId = context.imageId || imageId.value;
    const hasContextId = !!context.imageId;

    const { insertBlock } = useDispatch(blockEditorStore);
    const hasInnerBlocks = useSelect((select) => {
        const innerBlocks = select(blockEditorStore).getBlocks(clientId) || [];
        return innerBlocks.length > 0;
    });

    
    const addImage = () => {
        const newImageBlock = createBlock('easy-architect/image-display');
        const newCaptionBlock = createBlock('easy-architect/image-caption');
        insertBlock(newImageBlock, 0, clientId);
        insertBlock(newCaptionBlock, 1, clientId);
    }

    
    const blockProps = useBlockProps();
    const innerBlocksProps = useInnerBlocksProps({
        template: [['easy-architect/image-display'], ['easy-architect/image-caption']],
        renderAppender: false,
    });

    return (
        <>
            <div {...blockProps}>

                <BlockContextProvider value={{ imageId: displayId }}>
                    <InnerBlocks {...innerBlocksProps} />
                </BlockContextProvider>

                {!hasInnerBlocks &&
                    <Placeholder 
                        icon={icon}
                        label={__('Easy Image', 'easy-architect')}
                        instructions={__('Create default image and caption blocks.', 'easy-architect')}
                    >
                        <Button variant="primary" onClick={addImage}>{ __('Create default', 'easy-architect') }</Button>
                    </Placeholder>
                }

            </div>
            <InspectorControls>
                <PanelBody title={__('Image', 'easy-architect')}>
                    <EasyConnectionController
                        label={__('Image Selection', 'easy-architect')}
                        value={displayId}
                        onChange={(value) => { setAttributes({ imageId: value }) } }
                        connection={imageId}
                        disabled={hasContextId}
                        help={hasContextId ? __('Controlled by Gallery', 'easy-architect') : ''}
                    />
                </PanelBody>
            </InspectorControls>
        </>
    );
}
