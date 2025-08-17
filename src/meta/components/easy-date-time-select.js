import { __ } from '@wordpress/i18n';
import { dateI18n, getSettings } from '@wordpress/date';
import {
    Popover,
    Button,
    DateTimePicker
} from '@wordpress/components';
import { useState, useRef, useCallback } from '@wordpress/element';

/* Internal dependencies */
import EasyControlWrapper from './easy-control-wrapper';

export default function EasyDateTimeSelect({ 
    label, 
    value, 
    onChange, 
    disabled = false,
    help,
    metaField,
    onMetaFieldChange,
    metaKeyController,
    context
}) {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef();

    // Helper to get the current datetime value
    const getNowValue = () => {
        return new Date().toISOString();
    };

    // Memoize the render function to prevent recreation on each render
    const renderDateTimeSelect = useCallback(({ disabled: inheritedDisabled }) => (
        <>
            <Button
                ref={buttonRef}
                __next40pxDefaultSize
                onClick={() => setIsOpen(!isOpen)}
                className={!value ? 'easy-date-time-select__toggle' : 'easy-date-time-select__preview'}
                disabled={disabled || inheritedDisabled}
            >
                {value ? (
                    <span className="easy-date-time-select__preview-date">
                        {dateI18n(
                            `${getSettings().formats.date} ${getSettings().formats.time}`,
                            value
                        )}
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
                    className="easy-date-time-select__popover"
                >
                    <div className="easy-date-time-select__popover-header">
                        <span>{label}</span>
                        <div className="easy-date-time-select__popover-actions">
                            <Button
                                onClick={() => {
                                    onChange('');
                                    setIsOpen(false);
                                }}
                                variant="tertiary"
                                size="small"
                                disabled={disabled || inheritedDisabled}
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
                                disabled={disabled || inheritedDisabled}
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
                    <div className="easy-date-time-select__popover-content">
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
        </>
    ), [isOpen, value, onChange, disabled, label]);

    return (
        <EasyControlWrapper
            label={label}
            help={help}
            metaField={metaField}
            onMetaFieldChange={onMetaFieldChange}
            metaFieldType="datetime"
            metaKeyController={metaKeyController}
            context={context}
        >
            {renderDateTimeSelect}
        </EasyControlWrapper>
    );
}
