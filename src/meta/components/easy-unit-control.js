/* WordPress dependencies */
import {
    Flex,
    FlexItem,
    RangeControl,
    __experimentalUnitControl as UnitControl
} from '@wordpress/components';
import { useCallback } from '@wordpress/element';

/* Internal dependencies */
import EasyControlWrapper from './easy-control-wrapper';

/**
 * EasyUnitControl - Unit input with dual interface (input + range slider)
 */
export default function EasyUnitControl({
    label,
    value,
    onChange,
    onUnitChange,
    units = [],
    rangeControlConfig = {},
    constraints = { min: 0, max: 100, step: 1 },
    disabled = false,
    help,
    metaField,
    onMetaFieldChange,
    metaKeyController,
    context,
}) {
    // Parse the current value to get numeric value and unit
    const parseUnitValue = (value) => {
        const match = value.match(/^([\d.]+)([a-z%]+)$/);
        return match ? { value: parseFloat(match[1]), unit: match[2] } : { value: 40, unit: 'px' };
    };

    const parsed = parseUnitValue(value);

    // Get range control settings for current unit (fallback to constraints)
    const currentUnitConfig = rangeControlConfig[parsed.unit] || {};
    const unitMin = currentUnitConfig.min ?? constraints.min;
    const unitMax = currentUnitConfig.max ?? constraints.max;
    const unitStep = currentUnitConfig.step ?? constraints.step;

    // Memoize the render function to prevent recreation on each render
    const renderUnitInputs = useCallback(({ disabled: inheritedDisabled, constraints: finalConstraints }) => (
        <Flex gap={2}>
            <FlexItem isBlock>
                <UnitControl
                    value={value}
                    units={units}
                    onChange={onChange}
                    onUnitChange={onUnitChange}
                    min={finalConstraints.min}
                    size="__unstable-large"
                    label=""
                    disabled={disabled || inheritedDisabled}
                />
            </FlexItem>
            <FlexItem isBlock>
                <RangeControl
                    value={parsed.value}
                    min={unitMin}
                    max={unitMax}
                    step={unitStep}
                    withInputField={false}
                    onChange={(newValue) => onChange(`${newValue}${parsed.unit}`)}
                    __nextHasNoMarginBottom
                    __next40pxDefaultSize
                    label={label}
                    hideLabelFromVision
                    disabled={disabled || inheritedDisabled}
                />
            </FlexItem>
        </Flex>
    ), [value, units, onChange, onUnitChange, parsed.value, parsed.unit, unitMin, unitMax, unitStep, disabled]);

    return (
        <EasyControlWrapper
            label={label}
            help={help}
            metaField={metaField}
            onMetaFieldChange={onMetaFieldChange}
            metaFieldType="number" // Units are typically stored as strings
            constraints={constraints}
            metaKeyController={metaKeyController}
            context={context}
        >
            {renderUnitInputs}
        </EasyControlWrapper>
    );
}
