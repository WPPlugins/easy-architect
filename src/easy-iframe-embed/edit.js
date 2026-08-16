/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { 
    useBlockProps,
    BlockControls,
    InspectorControls,
} from '@wordpress/block-editor';
import {
    PanelBody,
    TextareaControl,
    TextControl,
    ToolbarButton,
    ToolbarGroup,
    __experimentalToolsPanel as ToolsPanel,
} from '@wordpress/components';
import { pencil } from '@wordpress/icons';
import { createBlock } from '@wordpress/blocks';
import { renderToString } from '@wordpress/element';

/**
 * Internal dependencies
 */
import { EmbedPlaceholder, EmbedPreview } from './components';
import { EasyConnectionController } from '../meta/components';
import { useImageData } from '../utils';
import { AspectRatioControl, ObjectPositionControl } from '../utils';

/**
 * Validate URL format
 */
function isValidUrl(urlString) {
    if (!urlString) return false;
    try {
        const urlObj = new URL(urlString);
        return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
        return false;
    }
}

/**
 * Edit component for Easy iFrame Embed block
 */
export default function Edit({ attributes, setAttributes, onReplace, connections, isSelected }) {
    
    const { url, noticeText, noticeUrl, aspectRatio, objectPosition } = attributes;
    const { thumbnailId } = connections;

    const [editingUrl, setEditingUrl] = useState('');
    const [isEditingURL, setIsEditingURL] = useState(false);
    const [cannotEmbed, setCannotEmbed] = useState(false);
    
    // Calculate aspect ratio string for inline style
    const aspectRatioStyle = aspectRatio ? `${aspectRatio.w} / ${aspectRatio.h}` : '16 / 9';
    
    const blockProps = useBlockProps({
        style: {
            aspectRatio: aspectRatioStyle
        }
    });
    
    const { imageData } = useImageData( thumbnailId.value );

    const handleSubmit = (event) => {
        if (event) {
            event.preventDefault();
        }

        const trimmedUrl = editingUrl.trim();
        
        if (isValidUrl(trimmedUrl)) {
            setAttributes({ url: trimmedUrl });
            setIsEditingURL(false);
            setCannotEmbed(false);
        } else {
            setCannotEmbed(true);
        }
    };

    const handleTryAgain = () => {
        setEditingUrl('');
        setCannotEmbed(false);
        setAttributes({ url: '' });
    };

    const handleConvertToLink = () => {
        const urlToUse = editingUrl || url;
        const link = <a href={urlToUse}>{urlToUse}</a>;
        onReplace(
            createBlock('core/paragraph', { content: renderToString(link) })
        );
    };

    // Use 'medium' size (300px) for ObjectPositionControl
    const mediumSize = imageData?.media_details?.sizes?.medium;
    const mediumSrc = mediumSize?.source_url || imageData?.source_url;

    const displayObjectPosition = (objectPosition)
        ? `${objectPosition.x * 100}% ${objectPosition.y * 100}%`
        : imageData?.meta?.eaar_object_position || '50% 50%';

    const resetAll = () => {
        setAttributes({
            aspectRatio: undefined,
            objectPosition: undefined,
        });
    }

    const showEditButton = url && !isEditingURL;

    return (
        <>
            {/* Block toolbar with Edit URL button */}
            {showEditButton && (
                <BlockControls group="block">
                    <ToolbarGroup>
                        <ToolbarButton
                            className="components-toolbar__control"
                            label={__('Edit URL', 'easy-architect')}
                            icon={pencil}
                            onClick={() => {
                                setEditingUrl(url);
                                setIsEditingURL(true);
                            }}
                        />
                    </ToolbarGroup>
                </BlockControls>
            )}

            {/* Settings sidebar */}
            <InspectorControls>
                <PanelBody title={__('Thumbnail', 'easy-architect')}>
                    <EasyConnectionController
                        label={__('Image Selection', 'easy-architect')}
                        value={thumbnailId.value}
                        onChange={(value) => { setAttributes({ thumbnailId: value }) } }
                        connection={thumbnailId}
                        help={__('Select an image to show before the content is loaded.', 'easy-architect')}
                    />
                </PanelBody>

                <PanelBody title={__('GDPR Notice', 'easy-architect')} initialOpen={false}>
                    <TextareaControl
                        __nextHasNoMarginBottom
                        label={__('Notice Text', 'easy-architect')}
                        help={__('Custom text for the GDPR notice. Leave empty to use the default text.', 'easy-architect')}
                        value={noticeText}
                        onChange={(value) => setAttributes({ noticeText: value })}
                        placeholder={__('When clicked, this content is loaded from external servers. See our privacy policy for details.', 'easy-architect')}
                        rows={3}
                    />
                    <TextControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Privacy Policy URL', 'easy-architect')}
                        help={__('Link to your privacy policy. Leave empty to use the WordPress privacy policy page.', 'easy-architect')}
                        value={noticeUrl}
                        onChange={(value) => setAttributes({ noticeUrl: value })}
                        type="url"
                        placeholder="https://example.com/privacy-policy"
                    />
                </PanelBody>

                <ToolsPanel
                    label={__('Utilities', 'easy-architect')}
                    resetAll={resetAll}
                    dropdownMenuProps={{ popoverProps: { placement: 'left-start', offset: 259 }}}
                >
                    <AspectRatioControl
                        aspectRatio={aspectRatio}
                        setAspectRatio={(value) => setAttributes({ aspectRatio: value })}
                    />
                    <ObjectPositionControl
                        objectPosition={objectPosition}
                        setObjectPosition={(value) => setAttributes({ objectPosition: value })}
                        mediumSrc={mediumSrc}
                    />
                </ToolsPanel>

            </InspectorControls>
            
            {/* Main block content */}
            <figure {...blockProps}>
                <div className="easy-iframe-embed-inner">
                    {(!url || isEditingURL) ? (
                        <EmbedPlaceholder
                            value={editingUrl}
                            onChange={setEditingUrl}
                            onSubmit={handleSubmit}
                            cannotEmbed={cannotEmbed}
                            onTryAgain={handleTryAgain}
                            onConvertToLink={handleConvertToLink}
                        />
                    ) : (
                        <EmbedPreview
                            url={url}
                            isSelected={isSelected}
                            thumbnailImage={imageData}
                            objectPosition={displayObjectPosition}
                            noticeText={noticeText}    
                        />
                    )}
                </div>
            </figure>
        </>
    );
}