import { __ } from '@wordpress/i18n';
import {
    TextControl,
    SelectControl,
    __experimentalVStack as VStack,
    __experimentalToolsPanelItem as ToolsPanelItem,
} from '@wordpress/components';

/**
 * CaptionSourceControl
 *
 * A pure UI control for selecting the caption source and related options.
 * Handles only attribute changes; display logic should be handled elsewhere.
 *
 * Props:
 * - attributes: { source, content, metaKey }
 * - setAttributes: function
 * - imageData: image REST API object (for meta field options)
 * - resetAll: function to reset all attributes to defaults
 */
export default function CaptionSourceControl({
    attributes,
    setAttributes,
    imageData,
    resetAll,
}) {
    const { source = 'caption', content = '', metaKey = '' } = attributes;

    // Options for the source select control
    const SOURCE_OPTIONS = [
        { value: 'caption', label: __('Image Caption', 'easy-architect') },
        { value: 'title', label: __('Image Title', 'easy-architect') },
        { value: 'meta', label: __('Image Meta', 'easy-architect') },
        { value: 'custom', label: __('Custom', 'easy-architect') },
    ];

    // Options for the meta key select control (show all keys)
    const metaOptions = Object.keys(imageData?.media_details?.image_meta || {})
        .map((key) => ({
            value: key,
            label: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        }));

    // Determine if the ToolsPanelItem should be marked as "has value"
    const hasValue = () =>
        source !== 'caption' ||
        (source === 'custom' && !!content) ||
        (source === 'meta' && !!metaKey);

    return (
        <ToolsPanelItem
            hasValue={hasValue}
            label={__('Caption Source', 'easy-architect')}
            onDeselect={resetAll}
            isShownByDefault={true}
        >
            <VStack spacing={ 4 }>
                <SelectControl
                    __next40pxDefaultSize
                    __nextHasNoMarginBottom
                    label={__('Source', 'easy-architect')}
                    value={source}
                    options={SOURCE_OPTIONS}
                    onChange={(value) => {
                        setAttributes({ source: value });
                    }}
                />
                {source === 'custom' && (
                    <TextControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Custom Caption', 'easy-architect')}
                        value={content}
                        placeholder={__('Add Caption', 'easy-architect')}
                        onChange={(value) => setAttributes({ content: value })}
                    />
                )}
                {source === 'meta' && (
                    <SelectControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Meta Field', 'easy-architect')}
                        value={metaKey}
                        options={metaOptions}
                        onChange={(value) => setAttributes({ metaKey: value })}
                    />
                )}
            </VStack>
        </ToolsPanelItem>
    );
}