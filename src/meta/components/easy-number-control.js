/* WordPress dependencies */
import {
    Flex,
    FlexItem,
    RangeControl,
    __experimentalNumberControl as NumberControl
} from '@wordpress/components';
import { useCallback } from '@wordpress/element';

/* Internal dependencies */
import EasyControlWrapper from './easy-control-wrapper';

/**
 * EasyNumberControl - Number input with dual interface
 */
export default function EasyNumberControl({ 
    label, 
    value, 
    onChange,
    constraints = { min: 0, max: 100, step: 0.1 },
    disabled = false,
    help,
    metaField,
    onMetaFieldChange,
    metaKeyController,
    context
}) {
    const numericValue = parseFloat(value) || 0;

    // Memoize the render function to prevent recreation on each render
    const renderNumberInputs = useCallback(({ disabled: inheritedDisabled, constraints: finalConstraints }) => (
        <Flex gap={2}>
            <FlexItem isBlock>
                <NumberControl
                    __next40pxDefaultSize
                    label=""
                    value={numericValue}
                    step={finalConstraints.step}
                    onChange={(newValue) => onChange(newValue || 0)}
                    disabled={disabled || inheritedDisabled}
                    size="__unstable-large"
                />
            </FlexItem>
            
            <FlexItem isBlock>
                <RangeControl
                    __nextHasNoMarginBottom
                    __next40pxDefaultSize
                    label={label}
                    hideLabelFromVision
                    value={numericValue}
                    min={finalConstraints.min}
                    max={finalConstraints.max}
                    step={finalConstraints.step}
                    onChange={(newValue) => onChange(newValue || 0) }
                    disabled={disabled || inheritedDisabled}
                    withInputField={false}
                />
            </FlexItem>
        </Flex>
    ), [numericValue, onChange, disabled] );

    return (
        <EasyControlWrapper
            label={label}
            help={help}
            metaField={metaField}
            onMetaFieldChange={onMetaFieldChange}
            metaFieldType="number" 
            constraints={constraints}
            metaKeyController={metaKeyController}
            context={context}
        >
            {renderNumberInputs}
        </EasyControlWrapper>
    );
}