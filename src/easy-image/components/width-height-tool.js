/**
 * WordPress dependencies
 */
import {
    __experimentalToolsPanelItem as ToolsPanelItem,
    __experimentalUnitControl as UnitControl,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';

// Renders controls to edit the width and height of an image or container.
export default function WidthHeightTool({
    panelId,
    value = {},
    onChange = () => {},
    units,
    isShownByDefault = true,
}) {
    // null, undefined, and 'auto' all represent the default value.
    const width = value.width === 'auto' ? '' : value.width ?? '';
    const height = value.height === 'auto' ? '' : value.height ?? '';

    const onDimensionChange = (dimension) => (nextDimension) => {
        const nextValue = { ...value };
        // Empty strings or undefined represent removing the value.
        if (!nextDimension) {
            delete nextValue[dimension];
        } else {
            nextValue[dimension] = nextDimension;
        }
        onChange(nextValue);
    };

    return (
        <>
            <ToolsPanelItem
                label={__('Width', 'easy-architect')}
                isShownByDefault={isShownByDefault}
                hasValue={() => width !== ''}
                onDeselect={onDimensionChange('width')}
                panelId={panelId}
                style={{ gridColumn: 'span 1' }}
            >
                <UnitControl
                    label={__('Width', 'easy-architect')}
                    placeholder={__('Auto', 'easy-architect')}
                    labelPosition="top"
                    units={units}
                    min={0}
                    value={width}
                    onChange={onDimensionChange('width')}
                    size="__unstable-large"
                />
            </ToolsPanelItem>
            <ToolsPanelItem
                label={__('Height', 'easy-architect')}
                isShownByDefault={isShownByDefault}
                hasValue={() => height !== ''}
                onDeselect={onDimensionChange('height')}
                panelId={panelId}
                style={{ gridColumn: 'span 1' }}
            >
                <UnitControl
                    label={__('Height', 'easy-architect')}
                    placeholder={__('Auto', 'easy-architect')}
                    labelPosition="top"
                    units={units}
                    min={0}
                    value={height}
                    onChange={onDimensionChange('height')}
                    size="__unstable-large"
                />
            </ToolsPanelItem>
        </>
    );
}
