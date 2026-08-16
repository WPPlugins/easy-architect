/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { 
    useBlockProps,
    BlockControls,
    InspectorControls 
} from '@wordpress/block-editor';
import {
    PanelBody,
    TextareaControl,
    TextControl,
    ToggleControl,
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

/**
 * Parse YouTube URL to extract video ID and start time
 * 
 * Supports various YouTube URL formats:
 * - https://www.youtube.com/watch?v=VIDEO_ID&t=123
 * - https://youtu.be/VIDEO_ID?t=123
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 * 
 * YouTube video IDs are always exactly 11 characters: a-z, A-Z, 0-9, _, -
 * Time parameter can be either &t=123 or &start=123 (seconds)
 * 
 * @param {string} url - YouTube URL to parse
 * @returns {Object|null} Object with videoId and startTime properties, or null if invalid
 */
function parseYouTubeUrl(url) {
    if (!url) return null;
    
    const result = {
        videoId: null,
        startTime: 0
    };
    
    // Extract video ID (11-character alphanumeric string)
    const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    
    if (match && match[1]) {
        result.videoId = match[1];
        
        // Extract time parameter (t=123 or start=123)
        const timeMatch = url.match(/[?&](?:t|start)=(\d+)/);
        if (timeMatch && timeMatch[1]) {
            result.startTime = parseInt(timeMatch[1], 10);
        }
    }
    
    return result;
}

/**
 * Format seconds into human-readable time string
 * 
 * @param {number} seconds - Time in seconds
 * @returns {string} Formatted time (e.g., "1:30" or "45s")
 */
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : `${secs}s`;
}

/**
 * Build canonical YouTube URL from video ID and start time
 * 
 * @param {string} videoId - YouTube video ID
 * @param {number} startTime - Start time in seconds
 * @returns {string} Canonical YouTube URL
 */
function buildYouTubeUrl(videoId, startTime = 0) {
    const base = `https://www.youtube.com/watch?v=${videoId}`;
    return startTime > 0 ? `${base}&t=${startTime}` : base;
}

/**
 * Edit component for Easy YouTube Embed block
 * 
 * GDPR-compliant YouTube embed that stores video locally and only loads
 * from YouTube after user consent.
 * 
 * Features:
 * - Local thumbnail caching (no external requests on page load)
 * - Start time support (from URL or manual input)
 * - Customizable GDPR notice
 * - Related videos control
 * 
 * @param {Object} props - Component props
 * @param {Object} props.attributes - Block attributes (videoId, startTime, related, noticeText, noticeUrl)
 * @param {Function} props.setAttributes - Function to update block attributes
 * @param {Function} props.onReplace - Function to replace block with another block type
 * @param {boolean} props.isSelected - Whether block is currently selected in editor
 */
export default function Edit({ attributes, setAttributes, onReplace, isSelected }) {
    
    const { videoId, startTime, related, noticeText, noticeUrl } = attributes;
    
    // Local state for URL editing
    const [url, setUrl] = useState('');
    const [isEditingURL, setIsEditingURL] = useState(false);
    const [cannotEmbed, setCannotEmbed] = useState(false);
    
    const blockProps = useBlockProps({
        style: {
            aspectRatio: '16 / 9'
        }
    });

    /**
     * Handle URL submission - parse and validate YouTube URL
     */
    const handleSubmit = (event) => {
        if (event) {
            event.preventDefault();
        }

        const result = parseYouTubeUrl(url);
        
        if (result && result.videoId) {
            // Valid YouTube URL - save videoId and startTime
            setAttributes({ 
                videoId: result.videoId,
                startTime: result.startTime 
            });
            setIsEditingURL(false);
            setCannotEmbed(false);
        } else {
            // Invalid URL - show error
            setCannotEmbed(true);
        }
    };

    /**
     * Reset form to try a different URL
     */
    const handleTryAgain = () => {
        setUrl('');
        setCannotEmbed(false);
        setAttributes({ videoId: '' });
    };

    /**
     * Convert block to a paragraph with a link
     */
    const handleConvertToLink = () => {
        const link = <a href={url}>{url}</a>;
        onReplace(
            createBlock('core/paragraph', { content: renderToString(link) })
        );
    };

    return (
        <>
            {videoId && !isEditingURL && (
                <BlockControls group="block">
                    <ToolbarGroup>
                        <ToolbarButton
                            className="components-toolbar__control"
                            label={__('Edit URL', 'easy-architect')}
                            icon={pencil}
                            onClick={() => {
                                setUrl(buildYouTubeUrl(videoId, startTime));
                                setIsEditingURL(true);
                            }}
                        />
                    </ToolbarGroup>
                </BlockControls>
            )}
            
            <InspectorControls>
                <PanelBody title={__('Video Settings', 'easy-architect')} initialOpen={true}>
                    <ToggleControl
                        __nextHasNoMarginBottom
                        label={__('Show related videos from other channels', 'easy-architect')}
                        help={
                            related
                                ? __('Related videos from any channel will be shown at the end.', 'easy-architect')
                                : __('Only related videos from the same channel will be shown.', 'easy-architect')
                        }
                        checked={related}
                        onChange={(value) => setAttributes({ related: value })}
                    />
                    <TextControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Start time (seconds)', 'easy-architect')}
                        help={
                            startTime > 0
                                ? __('Video will start at %s', 'easy-architect').replace('%s', formatTime(startTime))
                                : __('Leave at 0 to start from the beginning.', 'easy-architect')
                        }
                        type="number"
                        value={startTime}
                        onChange={(value) => setAttributes({ startTime: parseInt(value, 10) || 0 })}
                        min={0}
                        step={1}
                    />
                </PanelBody>
                
                <PanelBody title={__('GDPR Notice', 'easy-architect')} initialOpen={false}>
                    <TextareaControl
                        __nextHasNoMarginBottom
                        label={__('Notice Text', 'easy-architect')}
                        help={__('Custom text for the GDPR notice. Leave empty to use the default text.', 'easy-architect')}
                        value={noticeText}
                        onChange={(value) => setAttributes({ noticeText: value })}
                        placeholder={__('When clicked, this video is loaded from YouTube servers. See our privacy policy for details.', 'easy-architect')}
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
            
            <div {...blockProps}>
                {(!videoId || isEditingURL) ? (
                    <EmbedPlaceholder
                        value={url}
                        onChange={setUrl}
                        onSubmit={handleSubmit}
                        cannotEmbed={cannotEmbed}
                        onTryAgain={handleTryAgain}
                        onConvertToLink={handleConvertToLink}
                    />
                ) : (
                    <EmbedPreview
                        videoId={videoId}
                        startTime={startTime}
                        related={related}
                        noticeText={noticeText}
                        isSelected={isSelected}
                    />
                )}
            </div>
        </>
    );
}