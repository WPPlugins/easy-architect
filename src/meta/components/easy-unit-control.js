/* WordPress dependencies */
import {
    Flex,
    FlexItem,
    RangeControl,
    __experimentalUnitControl as UnitControl,
    __experimentalText as HelpText
} from '@wordpress/components';

/**
 * EasyUnitControl - Pure unit input UI component with dual interface
 * Shows label automatically when provided
 */
export default function EasyUnitControl({
    value,
    onChange,
    onUnitChange,
    disabled = false,
    units = [
        { value: 'px', label: 'px' },
        { value: '%', label: '%' },
        { value: 'em', label: 'em' },
        { value: 'rem', label: 'rem' }
    ],
    constraints = { min: 0, max: 100, step: 1 },
    rangeControlConfig = {
        px: { min: 0, max: 1000, step: 1 },
        '%': { min: 0, max: 100, step: 1 },
        em: { min: 0, max: 10, step: 0.1 },
        rem: { min: 0, max: 10, step: 0.1 }
    },
    label,      // If provided, show it above input
    help,       // If provided, show help text below input
    helpError   // If true, style help text as error
}) {
    // Parse the current value to get numeric value and unit
    const parseUnitValue = (unitValue) => {
        if (!unitValue) return { value: 0, unit: 'px' };
        
        const match = unitValue.match(/^([\d.]+)([a-z%]+)$/);
        return match ? { 
            value: parseFloat(match[1]), 
            unit: match[2] 
        } : { 
            value: 0, 
            unit: 'px' 
        };
    };

    const parsed = parseUnitValue(value);

    // Get range control settings for current unit (fallback to constraints)
    const currentUnitConfig = rangeControlConfig[parsed.unit] || {};
    const unitMin = currentUnitConfig.min ?? constraints.min;
    const unitMax = currentUnitConfig.max ?? constraints.max;
    const unitStep = currentUnitConfig.step ?? constraints.step;

    return (
        <div className="easy-unit-control easy-controller">
            {/* Auto-show label when provided */}
            {label && (
                <div className="easy-unit-control__label">
                    <span className="easy-label">
                        {label}
                    </span>
                </div>
            )}
            
            <Flex gap={2}>
                <FlexItem isBlock>
                    <UnitControl
                        __next40pxDefaultSize
                        label="" // No WordPress label - we handle our own
                        value={value}
                        units={units}
                        onChange={onChange}
                        onUnitChange={onUnitChange}
                        min={constraints.min}
                        disabled={disabled}
                    />
                </FlexItem>
                
                <FlexItem isBlock>
                    <RangeControl
                        __nextHasNoMarginBottom
                        __next40pxDefaultSize
                        label="" // No WordPress label - we handle our own
                        value={parsed.value}
                        min={unitMin}
                        max={unitMax}
                        step={unitStep}
                        withInputField={false}
                        onChange={(newValue) => onChange(`${newValue}${parsed.unit}`)}
                        disabled={disabled}
                    />
                </FlexItem>
            </Flex>
            
            {/* Component handles its own help text with error styling */}
            {help && (
                <HelpText className={`easy-help-text ${helpError ? 'easy-help-text--error' : ''}`}>
                    {help}
                </HelpText>
            )}
        </div>
    );
}
