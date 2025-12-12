/* --- WordPress Core Imports --- */
import { __ } from '@wordpress/i18n';
import { useBlockProps, InnerBlocks, InspectorControls } from '@wordpress/block-editor';
import {
    Button,
    RangeControl,
    SelectControl,
    __experimentalToolsPanel as ToolsPanel,
    __experimentalToolsPanelItem as ToolsPanelItem,
} from '@wordpress/components';
import { dispatch } from '@wordpress/data';
import { plus } from '@wordpress/icons';

const BLEND_MODES = [
    'normal',
    'multiply',
    'screen',
    'overlay',
    'darken',
    'lighten',
    'color-dodge',
    'color-burn',
    'hard-light',
    'soft-light',
    'difference',
    'exclusion',
    'hue',
    'saturation',
    'color',
    'luminosity',
];

const blendModeOptions = BLEND_MODES.map((mode) => ({
    label: mode.charAt(0).toUpperCase() + mode.slice(1).replace(/-/g, ' '),
    value: mode,
}));

const CustomAppender = ({ rootClientId }) => {
    const insertCustomCaption = () => {
        dispatch('core/block-editor').insertBlocks(
            wp.blocks.createBlock('easy-architect/image-caption', {
                className: 'is-style-overlay',
            }),
            undefined, // index (append at the end)
            rootClientId
        );
    };
    return (
        <Button
            className="block-editor-inserter__toggle is-next-40px-default-size"
            icon={plus}
            label="Add Overlay Caption"
            onClick={insertCustomCaption}
        />
    );
};

export default function Edit({ attributes, setAttributes, clientId, isSelected }) {
    const { blendMode, opacity } = attributes;

    const blockProps = useBlockProps({
        style: {
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            pointerEvents: isSelected ? 'none' : 'auto',
            ...(blendMode && { mixBlendMode: blendMode }),
            ...(isFinite(opacity) && { opacity }),
        },
    });

    return (
        <>
            <InspectorControls>
                <ToolsPanel
                    label={__('Utilities', 'easy-architect')}
                    resetAll={() => setAttributes({ blendMode: undefined, opacity: undefined })}
                    dropdownMenuProps={{ popoverProps: { placement: 'left-start', offset: 259 }}}
                >
                    <ToolsPanelItem
                        hasValue={() => !!blendMode}
                        label={__('Blend mode', 'easy-architect')}
                        onDeselect={() => setAttributes({ blendMode: undefined })}
                        onSelect={() => setAttributes({ blendMode: 'normal' })}
                        isShownByDefault={false}
                    >
                        <SelectControl
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                            label={__('Blend mode', 'easy-architect')}
                            value={blendMode}
                            options={blendModeOptions}
                            onChange={(value) => setAttributes({ blendMode: value })}
                        />
                    </ToolsPanelItem>
                    <ToolsPanelItem
                        hasValue={() => !!opacity}
                        label={__('Opacity', 'easy-architect')}
                        onDeselect={() => setAttributes({ opacity: undefined })}
                        onSelect={() => setAttributes({ opacity: 1 })}
                        isShownByDefault={false}
                    >
                        <RangeControl
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                            label={__('Opacity', 'easy-architect')}
                            value={opacity}
                            min={0}
                            max={1}
                            step={.05}
                            onChange={(value) => setAttributes({ opacity: value })}
                        />
                    </ToolsPanelItem>
                </ToolsPanel>
            </InspectorControls>

            <div {...blockProps}>
                <InnerBlocks
                    allowedBlocks={['easy-architect/image-caption']}
                    renderAppender={() => <CustomAppender rootClientId={clientId} />}
                />       
            </div>
        </>
    );
}
