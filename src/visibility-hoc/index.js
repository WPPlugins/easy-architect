/**
 * Visibility HOC - Responsive visibility controls for all blocks
 * 
 * Adds breakpoint-based visibility toggles to the block inspector:
 * - Mobile (< 600px)
 * - Tablet (600px - 960px)
 * - Desktop (> 960px)
 * 
 * @package EasyArchitect
 */

import { __ } from '@wordpress/i18n';
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { InspectorControls } from '@wordpress/block-editor';
import { BaseControl, Flex, Button } from '@wordpress/components';
import { desktop, tablet, mobile } from '@wordpress/icons';

/**
 * Add visibility attributes to all blocks
 */
function addVisibilityAttributes(settings) {
    // Skip for core blocks that don't support custom attributes
    if (typeof settings.attributes === 'undefined') {
        return settings;
    }

    // Add visibility attributes
    settings.attributes = {
        ...settings.attributes,
        visibilityMobile: {
            type: 'boolean',
            default: true,
        },
        visibilityTablet: {
            type: 'boolean',
            default: true,
        },
        visibilityDesktop: {
            type: 'boolean',
            default: true,
        },
    };

    return settings;
}

addFilter(
    'blocks.registerBlockType',
    'easy-architect/add-visibility-attributes',
    addVisibilityAttributes
);

/**
 * Add visibility controls to block inspector
 */
const withVisibilityControls = createHigherOrderComponent((BlockEdit) => {
    return (props) => {
        const { attributes, setAttributes, name } = props;
        const { visibilityMobile, visibilityTablet, visibilityDesktop } = attributes;

        // Skip for certain blocks where visibility doesn't make sense
        const skipBlocks = [
            'core/block', // Reusable blocks
        ];

        if (skipBlocks.includes(name)) {
            return <BlockEdit {...props} />;
        }

        return (
            <>
                <BlockEdit {...props} />
                <InspectorControls group="advanced">
                    <BaseControl
                        label={__('Visibility', 'easy-architect')}
                        help={__('Control visibility across different screen sizes.', 'easy-architect')}
                        __nextHasNoMarginBottom
                    >
                        <Flex gap={2} justify="flex-start">
                            <Button
                                icon={mobile}
                                label={__('Mobile (< 600px)', 'easy-architect')}
                                showTooltip
                                variant={visibilityMobile ? 'primary' : 'secondary'}
                                onClick={() => setAttributes({ visibilityMobile: !visibilityMobile })}
                            />
                            <Button
                                icon={tablet}
                                label={__('Tablet (600px - 960px)', 'easy-architect')}
                                showTooltip
                                variant={visibilityTablet ? 'primary' : 'secondary'}
                                onClick={() => setAttributes({ visibilityTablet: !visibilityTablet })}
                            />
                            <Button
                                icon={desktop}
                                label={__('Desktop (> 960px)', 'easy-architect')}
                                showTooltip
                                variant={visibilityDesktop ? 'primary' : 'secondary'}
                                onClick={() => setAttributes({ visibilityDesktop: !visibilityDesktop })}
                            />
                        </Flex>
                    </BaseControl>
                </InspectorControls>
            </>
        );
    };
}, 'withVisibilityControls');

addFilter(
    'editor.BlockEdit',
    'easy-architect/with-visibility-controls',
    withVisibilityControls
);

/**
 * Add visibility classes to block wrapper in editor
 */
const addEditorVisibilityClasses = createHigherOrderComponent((BlockListBlock) => {
    return (props) => {
        const { attributes } = props;
        const { visibilityMobile, visibilityTablet, visibilityDesktop } = attributes;

        // Build array of visibility classes
        const visibilityClasses = [];
        
        if (visibilityMobile === false) {
            visibilityClasses.push('ea-hide-mobile');
        }
        if (visibilityTablet === false) {
            visibilityClasses.push('ea-hide-tablet');
        }
        if (visibilityDesktop === false) {
            visibilityClasses.push('ea-hide-desktop');
        }
        
        // Add classes if any visibility is hidden
        if (visibilityClasses.length > 0) {
            return (
                <BlockListBlock 
                    {...props} 
                    className={`${props.className || ''} ${visibilityClasses.join(' ')}`.trim()}
                />
            );
        }
        
        return <BlockListBlock {...props} />;
    };
}, 'addEditorVisibilityClasses');

addFilter(
    'editor.BlockListBlock',
    'easy-architect/add-editor-visibility-classes',
    addEditorVisibilityClasses
);

/**
 * Add visibility classes to block wrapper (frontend)
 */
function addVisibilityClasses(props, blockType, attributes) {
    const { visibilityMobile, visibilityTablet, visibilityDesktop } = attributes;

    // Build array of visibility classes
    const visibilityClasses = [];
    
    if (visibilityMobile === false) {
        visibilityClasses.push('ea-hide-mobile');
    }
    if (visibilityTablet === false) {
        visibilityClasses.push('ea-hide-tablet');
    }
    if (visibilityDesktop === false) {
        visibilityClasses.push('ea-hide-desktop');
    }
    
    // Add classes if any visibility is hidden
    if (visibilityClasses.length > 0) {
        return {
            ...props,
            className: props.className 
                ? `${props.className} ${visibilityClasses.join(' ')}`
                : visibilityClasses.join(' '),
        };
    }
    
    return props;
}

addFilter(
    'blocks.getSaveContent.extraProps',
    'easy-architect/add-visibility-classes',
    addVisibilityClasses
);