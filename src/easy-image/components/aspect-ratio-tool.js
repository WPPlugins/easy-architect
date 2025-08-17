/**
 * WordPress dependencies
 */
import {
    SelectControl,
    __experimentalToolsPanelItem as ToolsPanelItem,
} from '@wordpress/components';
import { __, _x } from '@wordpress/i18n';
import { useSettings } from '@wordpress/block-editor';

export default function AspectRatioTool({
    panelId,
    value,
    onChange = () => {},
    options,
    defaultValue = 'auto',
    hasValue,
    isShownByDefault = true,
}) {
    // Use 'auto' as the default display value for aspect ratio
    const displayValue = value ?? 'auto';

    // Get default and theme aspect ratios from settings
    const [defaultRatios, themeRatios, showDefaultRatios] = useSettings(
        'dimensions.aspectRatios.default',
        'dimensions.aspectRatios.theme',
        'dimensions.defaultAspectRatios'
    );

    // Build options from theme and default ratios
    const themeOptions = themeRatios?.map(({ name, ratio }) => ({
        label: name,
        value: ratio,
    }));

    const defaultOptions = defaultRatios?.map(({ name, ratio }) => ({
        label: name,
        value: ratio,
    }));

    // Compose the aspect ratio options for the select control
    const aspectRatioOptions = [
        {
            label: _x('Original', 'Aspect ratio option for dimensions control', 'easy-architect'),
            value: 'auto',
        },
        ...(showDefaultRatios ? defaultOptions : []),
        ...(themeOptions ? themeOptions : []),
        {
            label: _x('Custom', 'Aspect ratio option for dimensions control', 'easy-architect'),
            value: 'custom',
            disabled: true,
            hidden: true,
        },
    ];

    return (
        <ToolsPanelItem
            hasValue={hasValue ? hasValue : () => displayValue !== defaultValue}
            label={__('Aspect ratio', 'easy-architect')}
            onDeselect={() => onChange(undefined)}
            isShownByDefault={isShownByDefault}
            panelId={panelId}
        >
            <SelectControl
                label={__('Aspect ratio', 'easy-architect')}
                value={displayValue}
                options={options ?? aspectRatioOptions}
                onChange={onChange}
                size="__unstable-large"
                __nextHasNoMarginBottom
            />
        </ToolsPanelItem>
    );
}
