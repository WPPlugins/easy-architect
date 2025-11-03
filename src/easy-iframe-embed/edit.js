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
    
    const { url, noticeText, noticeUrl } = attributes;
    const { thumbnailId } = connections;

    const [editingUrl, setEditingUrl] = useState('');
    const [isEditingURL, setIsEditingURL] = useState(false);
    const [cannotEmbed, setCannotEmbed] = useState(false);
    
    const blockProps = useBlockProps();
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

    const showEditButton = url && !isEditingURL;

    return (
        <>
            {/* Block toolbar with Edit URL button */}
            {showEditButton && (
                <BlockControls>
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
            </InspectorControls>
            
            {/* Main block content */}
            <div {...blockProps}>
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
                    />
                )}
            </div>
        </>
    );
}