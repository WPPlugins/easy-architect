/* WordPress dependencies */
import {
    Flex,
    FlexItem,
    __experimentalNumberControl as NumberControl,
    RangeControl,
    __experimentalText as HelpText
} from '@wordpress/components';

/**
 * EasyNumberControl - Pure number input UI component with dual interface
 * Shows label automatically when provided
 */
export default function EasyNumberControl({
    value,
    onChange,
    disabled = false,
    constraints = { min: 0, max: 100, step: 0.1 },
    label,      // If provided, show it above input
    help,       // If provided, show help text below input
    helpError   // If true, style help text as error
}) {

    // Mode-aware constraint application
    const isClampMode = constraints.mode === 'clamp';

    return (
        <div className="easy-number-control easy-controller">
            {/* Auto-show label when provided */}
            {label && (
                <div className="easy-number-control__label">
                    <span className="easy-label">
                        {label}
                    </span>
                </div>
            )}
            
            <Flex gap={2}>
                <FlexItem isBlock>
                    <NumberControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label="" // No WordPress label - we handle our own
                        value={value}
                        onChange={onChange}
                        min={isClampMode ? constraints.min : undefined}
                        max={isClampMode ? constraints.max : undefined}
                        step={constraints.step}
                        disabled={disabled}
                    />
                </FlexItem>
                
                <FlexItem isBlock>
                    <RangeControl
                        __nextHasNoMarginBottom
                        __next40pxDefaultSize
                        label="" // No WordPress label - we handle our own
                        value={value || 0}
                        min={constraints.min}
                        max={constraints.max}
                        step={constraints.step}
                        withInputField={false}
                        onChange={onChange}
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