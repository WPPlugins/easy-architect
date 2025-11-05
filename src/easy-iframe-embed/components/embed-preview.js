/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';
import { SandBox } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { seen, unseen } from '@wordpress/icons';

/**
 * Generate iframe HTML for preview
 */
function getIframeHtml( url ) {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        html, body {
            width: 100%;
            height: 100%;
            overflow: hidden;
        }
        body {
            position: relative;
        }
        iframe {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            border: 0;
        }
    </style>
</head>
<body>
    <iframe 
        src="${url}" 
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
        title="External Content"
    ></iframe>
</body>
</html>
    `.trim();
}

/**
 * EmbedPreview component for generic iframe preview
 *
 * @param {Object} props - Component props
 * @param {string} props.url - URL to embed
 * @param {boolean} props.isSelected - Whether block is selected
 * @param {Object} props.thumbnailImage - Thumbnail image object from media library
 * @param {string} props.objectPosition - CSS value for objectPosition - not set defaults to 50% 50%
 * @param {string} props.noticeText - Custom GDPR notice text
 */
export default function EmbedPreview( { url, isSelected, thumbnailImage, objectPosition = '50% 50%', noticeText = '' } ) {
    const [ interactive, setInteractive ] = useState( false );
    const [ showPreview, setShowPreview ] = useState( true );

    if ( ! isSelected && interactive ) {
        setInteractive( false );
    }

    const hideOverlay = () => {
        setInteractive( true );
    };

    // Extract hostname from URL for title
    let hostname = 'external site';
    try {
        hostname = new URL( url ).hostname;
    } catch ( e ) {
        // Ignore parsing errors
    }

    const iframeTitle = sprintf(
        // translators: %s: hostname of embedded content
        __( 'Embedded content from %s', 'easy-architect' ),
        hostname
    );

    // Use custom notice text or default
    const displayNoticeText = noticeText || __( 'When clicked, this content is loaded from external servers. See our privacy policy for details.', 'easy-architect' );

    /* eslint-disable jsx-a11y/no-static-element-interactions */
    return (
        <>
            {/* Block Controls for preview toggle */}
            <BlockControls group="block">
                <ToolbarGroup>
                    <ToolbarButton
                        className="components-toolbar__control"
                        label={showPreview ? __('Show Embedded Content', 'easy-architect') : __('Show Preview', 'easy-architect')}
                        icon={showPreview ? unseen : seen}
                        onClick={() => setShowPreview(!showPreview)}
                        isPressed={!showPreview}
                    />
                </ToolbarGroup>
            </BlockControls>

            {/* Frontend preview mode: show thumbnail or placeholder with overlay */}
            {showPreview && (
                <>
                    {thumbnailImage && (
                        <img 
                            src={thumbnailImage.source_url} 
                            alt={thumbnailImage.alt || ''} 
                            className="easy-iframe-embed-thumbnail"
                            style={{objectPosition}}
                        />
                    )}
                    
                    {/* Hostname badge - always shown */}
                    <div className="easy-iframe-embed-hostname-badge">
                        {sprintf(
                            // translators: %s: hostname
                            __( '%s (Preview)', 'easy-architect' ),
                            hostname
                        )}
                    </div>
                    
                    {/* Load button */}
                    <button 
                        className="easy-iframe-load-button"
                        type="button"
                        disabled
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-8-2h2v-2h-2v2zm0-3h2V8h-2v6z"/>
                        </svg>
                        {__( 'Load Content', 'easy-architect' )}
                    </button>
                    
                    {/* GDPR notice */}
                    <div className="easy-iframe-embed-gdpr-notice">
                        {displayNoticeText} <a href="#">{__( 'Privacy Policy', 'easy-architect' )}</a>
                    </div>
                </>
            )}

            {/* Embedded content mode: show actual iframe */}
            {!showPreview && (
                <>
                    <SandBox
                        html={ getIframeHtml( url ) }
                        title={ iframeTitle }
                        onFocus={ hideOverlay }
                    />
                    { ! interactive && (
                        <div
                            className="block-library-embed__interactive-overlay"
                            onMouseUp={ hideOverlay }
                        />
                    ) }
                </>
            )}
        </>
    );
    /* eslint-enable jsx-a11y/no-static-element-interactions */
}