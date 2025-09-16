/* --- WordPress Core Imports --- */
import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { useEffect, useState } from '@wordpress/element';
import { __experimentalToolsPanel as ToolsPanel } from '@wordpress/components';

// Internal Dependencies
import { CaptionSourceControl } from './components';
import { useImageData, TypographyBlockControls, convertHtmlCaptionToDisplay } from '../utils';

/**
 * Edit component for the ImageCaption block.
 * Handles caption source selection, preview, and typography controls.
 */
export default function Edit({ attributes, setAttributes, context, ...props}) {
    // Destructure block attributes
    const { source, metaKey, content, style } = attributes;
    const { imageId } = context;

    // Always fetch image data (hooks must be called unconditionally)
    const { imageData, isLoading } = useImageData(imageId);
    
    // Local state for the caption text to display in the editor
    const [displayText, setDisplayText] = useState('');

    const blockProps = useBlockProps();

    /**
     * Effect: Update displayText whenever relevant data or attributes change.
     */
    useEffect(() => {
        let newText = '';
        
        if (source === 'custom') {
            // For custom source, use content immediately (no loading needed)
            newText = content || '';
        } else if (source === 'caption') {
            newText = convertHtmlCaptionToDisplay(imageData?.caption?.rendered || '');
        } else if (source === 'title') {
            newText = convertHtmlCaptionToDisplay(imageData?.title?.rendered || '');
        } else if (source === 'meta') {
            const meta = imageData?.media_details?.image_meta || {};
            const val = meta[metaKey];
            newText = Array.isArray(val) ? val.join(', ') : (val || '');
        }
        
        setDisplayText(newText);
    }, [imageData?.caption?.rendered, imageData?.title?.rendered, content, source, metaKey]);

    /**
     * Reset all caption-related attributes to their defaults.
     */
    const resetAll = () => {
        setAttributes({
            source: 'caption',
            content: '',
            metaKey: '',
        });
    };

    const FigCaption = () => {
        // Show custom content immediately, or displayText for other sources
        const showCaption = (content && source === "custom") || !!displayText;

        return (
            <figcaption {...blockProps}>
                {/* Show content when we have it */}
                {showCaption && (
                    <span dangerouslySetInnerHTML={{ __html: displayText || content }} />
                )}
                
                {/* Show loading or placeholder when no content */}
                {!showCaption && (
                    <span style={{
                        opacity: 0.6,
                        fontStyle: 'italic',
                        fontSize: '0.9em'
                    }}>
                        {source === 'custom'
                            ? __('Enter custom caption content...', 'easy-architect')
                            : __('Empty', 'easy-architect')
                        }
                    </span>
                )}
            </figcaption>
        );
    };

    return (
        <>
            {/* Typography controls for the caption */}
            <TypographyBlockControls
                style={style}
                setAttributes={setAttributes}
            />

            {/* Inspector sidebar: Caption source and options */}
            <InspectorControls>
                <ToolsPanel
                    label={__('Caption Settings', 'easy-architect')}
                    resetAll={resetAll}
                    dropdownMenuProps={{ popoverProps: { placement: 'left-start', offset: 259 }}}
                >
                    <CaptionSourceControl
                        imageData={imageData}
                        attributes={attributes}
                        setAttributes={setAttributes}
                        resetAll={resetAll}
                    />
                </ToolsPanel>
            </InspectorControls>

            {/* Caption preview in the editor */}
            <FigCaption />
        </>
    );
}
