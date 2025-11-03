/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { SandBox } from '@wordpress/components';
import { useState } from '@wordpress/element';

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

export default function EmbedPreview({
    videoId,
    startTime = 0,
    related = false,
    isSelected,
}) {
    const [interactive, setInteractive] = useState(false);

    if (!isSelected && interactive) {
        setInteractive(false);
    }

    const hideOverlay = () => {
        setInteractive(true);
    };

    /* eslint-disable jsx-a11y/no-static-element-interactions */
    return (
        <figure className="wp-block-embed is-type-video is-provider-youtube wp-block-embed-youtube wp-embed-aspect-16-9 wp-has-aspect-ratio wp-embed-responsive">
            <div className="wp-block-embed__wrapper">
                <SandBox
                    html={getYouTubeEmbedHtml(videoId, startTime, related)}
                    title={__('Embedded content from youtube.com', 'easy-architect')}
                    onFocus={hideOverlay}
                />
                {!interactive && (
                    <div
                        className="block-library-embed__interactive-overlay"
                        onMouseUp={hideOverlay}
                    />
                )}
            </div>
        </figure>
    );
    /* eslint-enable jsx-a11y/no-static-element-interactions */
}