import { __ } from '@wordpress/i18n';
import { dateI18n, getSettings } from '@wordpress/date';
import {
    BaseControl,
    Popover,
    Button,
    DateTimePicker,
    DatePicker,
    TimePicker
} from '@wordpress/components';
import { useState, useRef } from '@wordpress/element';

export default function DateTimeSelect({ label, value, onChange, mode = 'datetime' }) {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef();

    let Picker;
    switch (mode) {
        case 'date':
            Picker = DatePicker;
            break;
        case 'time':
            Picker = TimePicker;
            break;
        default:
            Picker = DateTimePicker;
    }

    // Helper to get the correct value for "Now"/"Today"
    const getNowValue = () => {
        const now = new Date();
        if (mode === 'date') {
            // Return only the date part in ISO format (YYYY-MM-DD)
            return now.toISOString().split('T')[0];
        }
        if (mode === 'time') {
            // Return only the time part in HH:mm:ss (24h)
            return now.toTimeString().split(' ')[0];
        }
        // Default: full ISO string
        return now.toISOString();
    };

    // Helper to get the correct button label
    const getNowLabel = () => {
        if (mode === 'date') return __('Today', 'easy-architect');
        if (mode === 'time') return __('Now', 'easy-architect');
        return __('Now', 'easy-architect');
    };

    return (
        <BaseControl label={label} __nextHasNoMarginBottom>
            <Button
                ref={buttonRef}
                __next40pxDefaultSize
                onClick={ () => setIsOpen(!isOpen) }
                className={ !value ? 'editor-meta-date__toggle' : 'editor-meta-date__preview' }
            >
                { value ? (
                    <span className="editor-meta-date__preview-date">
                        { mode === 'date' && dateI18n(getSettings().formats.date, value) }
                        { mode === 'time' && dateI18n(getSettings().formats.time, value) }
                        { mode === 'datetime' && dateI18n(
                            `${getSettings().formats.date} ${getSettings().formats.time}`,
                            value
                        ) }
                    </span>
                ) : (
                    mode === 'date'
                        ? __('Set date', 'easy-architect')
                        : mode === 'time'
                            ? __('Set time', 'easy-architect')
                            : __('Set date & time', 'easy-architect')
                )}
            </Button>
            { isOpen && (
                <Popover
                    anchor={buttonRef.current}
                    onClose={ () => setIsOpen(false) }
                    placement="right-start"
                    focusOnMount={false}
                    focusLock={true}
                    className="editor-meta-date__popover"
                >
                    <div className="editor-meta-date__popover-header">
                        <span>{ label }</span>
                        <div className="editor-meta-date__popover-actions">
                            <Button
                                onClick={ () => {
                                    onChange(getNowValue());
                                    setIsOpen(false);
                                } }
                                variant="tertiary"
                                size="small"
                            >
                                { getNowLabel() }
                            </Button>
                            <Button
                                icon="no-alt"
                                label={ __('Close', 'easy-architect') }
                                onClick={ () => setIsOpen(false) }
                                variant="tertiary"
                                size="small"
                            />
                        </div>
                    </div>
                    <div className="editor-meta-date__popover-content">
                        <Picker
                            currentDate={ value }
                            onChange={ (newDate) => {
                                onChange(newDate);
                                setIsOpen(false);
                            } }
                            is12Hour={ getSettings().formats.time.indexOf('a') !== -1 }
                        />
                    </div>
                </Popover>
            ) }
        </BaseControl>
    );
}
