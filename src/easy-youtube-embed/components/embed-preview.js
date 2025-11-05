/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';
import { SandBox } from '@wordpress/components';
import { useState, useEffect } from '@wordpress/element';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { seen, unseen } from '@wordpress/icons';

/**
 * Generate complete HTML document for YouTube embed
 *
 * Used with WordPress SandBox component to create an isolated iframe
 * that displays the YouTube player in the block editor without cross-origin issues.
 *
 * @param {string} videoId - YouTube video ID
 * @param {number} startTime - Start time in seconds (0 = start from beginning)
 * @param {boolean} related - Whether to show related videos from other channels
 * @returns {string} Complete HTML document string
 */
function getYouTubeEmbedHtml(videoId, startTime = 0, related = false) {
    const rel = related ? '1' : '0';
    const start = startTime > 0 ? `&start=${startTime}` : '';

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
        src="https://www.youtube.com/embed/${videoId}?rel=${rel}${start}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
        title="YouTube video player"
    ></iframe>
</body>
</html>
    `.trim();
}

/**
 * Get URL for locally cached thumbnail
 * 
 * @param {string} videoId - YouTube video ID
 * @returns {string} URL to cached thumbnail
 */
function getLocalThumbnailUrl(videoId) {
    // WordPress upload URL is available globally
    // Construct path to cached thumbnail
    const uploadUrl = window.wpApiSettings?.root || '/wp-json/';
    const baseUrl = uploadUrl.replace('/wp-json/', '');
    return `${baseUrl}/wp-content/uploads/easy-youtube-embed/thumbnails/${videoId}.jpg`;
}

/**
 * Get YouTube thumbnail URL (fallback to direct YouTube URLs)
 * 
 * @param {string} videoId - YouTube video ID
 * @returns {Array} Array of thumbnail URLs to try (local first, then YouTube)
 */
function getThumbnailUrls(videoId) {
    return [
        getLocalThumbnailUrl(videoId),
        `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    ];
}

export default function EmbedPreview({
    videoId,
    startTime = 0,
    related = false,
    noticeText = '',
    isSelected,
}) {
    const [interactive, setInteractive] = useState(false);
    const [showPreview, setShowPreview] = useState(true);
    const [thumbnailUrl, setThumbnailUrl] = useState(null);

    // Check thumbnail availability on mount and when videoId changes
    useEffect(() => {
        const thumbnailUrls = getThumbnailUrls(videoId);
        let cancelled = false;

        // Try each URL in sequence until one works
        const tryThumbnails = async () => {
            for (const url of thumbnailUrls) {
                if (cancelled) break;

                try {
                    const img = new Image();
                    
                    // Wrap image loading in a promise
                    const loaded = await new Promise((resolve, reject) => {
                        img.onload = () => {
                            // Check if it's a valid image (not the tiny default placeholder)
                            if (img.width > 100) {
                                resolve(true);
                            } else {
                                reject(new Error('Invalid thumbnail'));
                            }
                        };
                        img.onerror = () => reject(new Error('Failed to load'));
                        img.src = url;
                    });

                    if (loaded && !cancelled) {
                        setThumbnailUrl(url);
                        break;
                    }
                } catch (error) {
                    // Try next URL
                    continue;
                }
            }
        };

        tryThumbnails();

        return () => {
            cancelled = true;
        };
    }, [videoId]);

    if (!isSelected && interactive) {
        setInteractive(false);
    }

    const hideOverlay = () => {
        setInteractive(true);
    };

    // Use custom notice text or default
    const displayNoticeText = noticeText || __( 'When clicked, this video is loaded from YouTube servers. See our privacy policy for details.', 'easy-architect' );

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

            {/* Frontend preview mode: show thumbnail with play button */}
            {showPreview && (
                <div className="easy-youtube-embed-inner">
                    {thumbnailUrl && (
                        <img 
                            src={thumbnailUrl} 
                            alt={__('YouTube video thumbnail', 'easy-architect')} 
                            width="1280"
                            height="720"
                        />
                    )}
                    
                    {/* Preview badge - only shown in editor */}
                    <div className="easy-youtube-embed-preview-badge">
                        {__('(Preview)', 'easy-architect')}
                    </div>
                    
                    {/* Play button */}
                    <button 
                        className="easy-youtube-embed-play-button"
                        type="button"
                        disabled
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M8 5v14l11-7z"/>
                        </svg>
                    </button>
                    
                    {/* GDPR notice */}
                    <div className="easy-youtube-embed-gdpr-notice">
                        {displayNoticeText} <a href="#">{__( 'Privacy Policy', 'easy-architect' )}</a>
                    </div>
                </div>
            )}

            {/* Embedded content mode: show actual YouTube player */}
            {!showPreview && (
                <div className="easy-youtube-embed-inner">
                    <SandBox
                        html={getYouTubeEmbedHtml(videoId, startTime, related)}
                        title={__('Embedded content from youtube.com', 'easy-architect')}
                        onFocus={hideOverlay}
                    />
                    {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
                    {!interactive && (
                        <div
                            className="block-library-embed__interactive-overlay"
                            onMouseUp={hideOverlay}
                        />
                    )}
                </div>
            )}
        </>
    );
}