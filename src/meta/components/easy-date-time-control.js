import { __ } from '@wordpress/i18n';
import { dateI18n, getSettings } from '@wordpress/date';
import {
    Popover,
    Button,
    DateTimePicker,
    __experimentalText as HelpText
} from '@wordpress/components';
import { useState, useRef } from '@wordpress/element';

/**
 * EasyDateTimeControl - Pure datetime input UI component
 * Shows label automatically when provided
 */
export default function EasyDateTimeControl({ 
    value, 
    onChange, 
    disabled = false,
    constraints = {},
    label,        // If provided, show it above input
    popoverLabel, // If provided, use in popover header (otherwise uses label or fallback)
    help,         // If provided, show help text below input
    helpError     // If true, style help text as error
}) {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef();

    // Helper to get the current datetime value
    const getNowValue = () => {
        return new Date().toISOString();
    };

    // Format value for display
    const formatValue = (dateValue) => {
        if (!dateValue) return null;
        
        try {
            return dateI18n(
                `${getSettings().formats.date} ${getSettings().formats.time}`,
                dateValue
            );
        } catch (error) {
            return dateValue;
        }
    };

    const formattedValue = formatValue(value);
    
    // Popover label priority: popoverLabel → label → fallback
    const finalPopoverLabel = popoverLabel || label || __('Select Date & Time', 'easy-architect');

    return (
        <div className="easy-date-time-control easy-controller">
            {/* Auto-show label when provided */}
            {label && (
                <div className="easy-date-time-control__label">
                    <span className="easy-label">
                        {label}
                    </span>
                </div>
            )}
            
            <Button
                ref={buttonRef}
                __next40pxDefaultSize
                onClick={() => setIsOpen(!isOpen)}
                className={
                    !value 
                        ? 'easy-button-base easy-date-time-control__toggle' 
                        : 'easy-button-base easy-date-time-control__preview'
                }
                disabled={disabled}
            >
                {formattedValue ? (
                    <span className="easy-date-time-control__preview-date">
                        {formattedValue}
                    </span>
                ) : (
                    __('Set date & time', 'easy-architect')
                )}
            </Button>
            
            {isOpen && (
                <Popover
                    anchor={buttonRef.current}
                    onClose={() => setIsOpen(false)}
                    placement="right-start"
                    focusOnMount={false}
                    focusLock={false}
                    className="easy-popover easy-date-time-control__popover"
                >
                    <div className="easy-popover__header easy-date-time-control__popover-header">
                        <span className="easy-label">
                            {finalPopoverLabel}
                        </span>
                        
                        <div className="easy-popover__actions easy-date-time-control__popover-actions">
                            <Button
                                onClick={() => {
                                    onChange('');
                                    setIsOpen(false);
                                }}
                                variant="tertiary"
                                size="small"
                                disabled={disabled}
                            >
                                {__('Reset', 'easy-architect')}
                            </Button>
                            <Button
                                onClick={() => {
                                    onChange(getNowValue());
                                    setIsOpen(false);
                                }}
                                variant="tertiary"
                                size="small"
                                disabled={disabled}
                            >
                                {__('Now', 'easy-architect')}
                            </Button>
                            <Button
                                icon="no-alt"
                                label={__('Close', 'easy-architect')}
                                onClick={() => setIsOpen(false)}
                                variant="tertiary"
                                size="small"
                            />
                        </div>
                    </div>
                    <div className="easy-popover__content easy-date-time-control__popover-content">
                        <DateTimePicker
                            currentDate={value}
                            onChange={(newValue) => {
                                onChange(newValue);
                            }}
                            is12Hour={getSettings().formats.time.indexOf('a') !== -1}
                        />
                    </div>
                </Popover>
            )}
            
            {/* Component handles its own help text with error styling */}
            {help && (
                <HelpText className={`easy-help-text ${helpError ? 'easy-help-text--error' : ''}`}>
                    {help}
                </HelpText>
            )}
        </div>
    );
}
