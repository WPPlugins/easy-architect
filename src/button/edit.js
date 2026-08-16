/* --- WordPress Core Imports --- */
import { __ } from '@wordpress/i18n';
import { useState, useCallback, useEffect } from '@wordpress/element';
import {
    useBlockProps,
    useInnerBlocksProps,
    InspectorControls,
} from '@wordpress/block-editor';
import { PanelBody, SelectControl } from '@wordpress/components';

// Internal components
import { LinkBlockControl } from './components';

const TEMPLATE = [
    [
        'easy-architect/easy-glyph',
        {
            glyph: '↑',
            className: 'icon',
            style: {
                color: {
                    text: '#fff',
                },
                typography: { lineHeight: '1' },
            },
            fontSize: 'x-large',
        },
    ],
    [
        'core/paragraph',
        {
            placeholder: 'Button text...',
            style: {
                color: {
                    text: '#fff',
                },
                typography: {
                    lineHeight: '1',
                    textTransform: 'uppercase'
                },
            },
        },
    ]
];

export default function Edit({ attributes, setAttributes, clientId, isSelected }) {
    const { url, linkTarget, rel, enableScroll, scrollBehavior, hoverEffect } = attributes;
    const [popoverAnchor, setPopoverAnchor] = useState(null);
    
    // Check if URL is an anchor (starts with #)
    const isAnchorLink = url && url.startsWith('#');
    
    // Auto-enable scroll when anchor link is selected
    useEffect(() => {
        if (isAnchorLink && !enableScroll) {
            setAttributes({ enableScroll: true });
        } else if (!isAnchorLink && enableScroll) {
            setAttributes({ enableScroll: false });
        }
    }, [isAnchorLink, enableScroll, setAttributes]);
    
    // Handle link changes
    const handleLinkChange = useCallback((linkAttributes) => {
        setAttributes(linkAttributes);
    }, [setAttributes]);

    // Keyboard shortcuts
    function onKeyDown(event) {
        if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            // Link control will handle this via ToolbarButton
        }
    }
    
    const blockProps = useBlockProps({
        ref: setPopoverAnchor,
        onKeyDown,
        className: hoverEffect ? `hover-effect-${hoverEffect}` : '',
    });
    
    const { children, ...innerBlocksProps } = useInnerBlocksProps(
        blockProps,
        {
            template: TEMPLATE,
            renderAppender: false,
        }
    );

    return (
        <>
            <LinkBlockControl
                url={url}
                linkTarget={linkTarget}
                rel={rel}
                onChange={handleLinkChange}
                isSelected={isSelected}
                popoverAnchor={popoverAnchor}
            />

            <InspectorControls>
                <PanelBody title={__('Button Settings', 'easy-architect')} initialOpen={true}>
                    <SelectControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Hover effect', 'easy-architect')}
                        value={hoverEffect}
                        options={[
                            { label: __('None', 'easy-architect'), value: 'none' },
                            { label: __('Lift', 'easy-architect'), value: 'lift' },
                            { label: __('Grow', 'easy-architect'), value: 'grow' },
                            { label: __('Fade', 'easy-architect'), value: 'fade' },
                        ]}
                        onChange={(value) => setAttributes({ hoverEffect: value })}
                    />
                    
                    {isAnchorLink && (
                        <SelectControl
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                            label={__('Scroll behavior', 'easy-architect')}
                            value={scrollBehavior}
                            options={[
                                { label: __('Smooth', 'easy-architect'), value: 'smooth' },
                                { label: __('Instant', 'easy-architect'), value: 'auto' },
                            ]}
                            onChange={(value) => setAttributes({ scrollBehavior: value })}
                            help={__('How the page scrolls to the anchor', 'easy-architect')}
                        />
                    )}
                </PanelBody>
            </InspectorControls>
            <div {...innerBlocksProps}>
                {children}
            </div>
        </>
    );
}
