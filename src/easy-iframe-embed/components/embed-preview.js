/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';
import { SandBox } from '@wordpress/components';
import { useState } from '@wordpress/element';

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
 */
export default function EmbedPreview( { url, isSelected, thumbnailImage } ) {
    const [ interactive, setInteractive ] = useState( false );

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

    // Get object position from image meta
    const objectPosition = thumbnailImage?.meta?.eaar_object_position || '';
    const imageStyle = objectPosition ? { objectPosition } : {};

    /* eslint-disable jsx-a11y/no-static-element-interactions */
    return (
        <figure className="easy-iframe-embed-wrapper">
            <div className="easy-iframe-embed-inner">
                {thumbnailImage ? (
                    <>
                        <img 
                            src={thumbnailImage.source_url} 
                            alt={thumbnailImage.alt || ''} 
                            className="easy-iframe-embed-thumbnail"
                            style={imageStyle}
                        />
                        <div className="easy-iframe-embed-preview-overlay">
                            {sprintf(
                                // translators: %s: hostname
                                __( 'Preview: %s', 'easy-architect' ),
                                hostname
                            )}
                        </div>
                    </>
                ) : (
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
            </div>
        </figure>
    );
    /* eslint-enable jsx-a11y/no-static-element-interactions */
}