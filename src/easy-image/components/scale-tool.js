/**
 * WordPress dependencies
 */
import {
    __experimentalToolsPanelItem as ToolsPanelItem,
    __experimentalToggleGroupControl as ToggleGroupControl,
    __experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from '@wordpress/components';
import { useMemo } from '@wordpress/element';
import { __, _x } from '@wordpress/i18n';

const DEFAULT_SCALE_OPTIONS = [
    {
        value: 'fill',
        label: _x('Fill', 'Scale option for dimensions control', 'easy-architect'),
        help: __('Fill the space by stretching the content.', 'easy-architect'),
    },
    {
        value: 'contain',
        label: _x('Contain', 'Scale option for dimensions control', 'easy-architect'),
        help: __('Fit the content to the space without clipping.', 'easy-architect'),
    },
    {
        value: 'cover',
        label: _x('Cover', 'Scale option for dimensions control', 'easy-architect'),
        help: __("Fill the space by clipping what doesn't fit.", 'easy-architect'),
    },
    {
        value: 'none',
        label: _x('None', 'Scale option for dimensions control', 'easy-architect'),
        help: __('Do not adjust the sizing of the content. Content that is too large will be clipped, and content that is too small will have additional padding.', 'easy-architect'),
    },
    {
        value: 'scale-down',
        label: _x('Scale down', 'Scale option for dimensions control', 'easy-architect'),
        help: __('Scale down the content to fit the space if it is too big. Content that is too small will have additional padding.', 'easy-architect'),
    },
];

// A tool to select the CSS object-fit property for the image.
export default function ScaleTool({
    panelId,
    value,
    onChange,
    options = DEFAULT_SCALE_OPTIONS,
    defaultValue = DEFAULT_SCALE_OPTIONS[0].value,
    isShownByDefault = true,
}) {
    // Match the CSS default so if the value is used directly in CSS it will look correct in the control.
    const displayValue = value ?? 'fill';

    const scaleHelp = useMemo(() => {
        return options.reduce((acc, option) => {
            acc[option.value] = option.help;
            return acc;
        }, {});
    }, [options]);

    return (
        <ToolsPanelItem
            label={__('Scale', 'easy-architect')}
            isShownByDefault={isShownByDefault}
            hasValue={() => displayValue !== defaultValue}
            onDeselect={() => onChange(defaultValue)}
            panelId={panelId}
        >
            <ToggleGroupControl
                __nextHasNoMarginBottom
                label={__('Scale', 'easy-architect')}
                isBlock
                help={scaleHelp[displayValue]}
                value={displayValue}
                onChange={onChange}
                size="__unstable-large"
            >
                {options.map((option) => (
                    <ToggleGroupControlOption
                        key={option.value}
                        {...option}
                    />
                ))}
            </ToggleGroupControl>
        </ToolsPanelItem>
    );
}
