/* WordPress dependencies */
import { __ } from '@wordpress/i18n';
import {
    Popover,
    Button,
    Dashicon,
    SelectControl
} from '@wordpress/components';
import {useState, useEffect } from '@wordpress/element';
import { useMetaConnectionFields } from '../hooks';

export default function EasyMetaButton({
    metaField,
    onMetaFieldChange,
    metaFieldType = 'number',
    onHelpTextChange,
    context
}) {
    const [openMetaPopover, setOpenMetaPopover] = useState(false);

    const {
        compatibleFields,
        isConnected,
        hasConnectionError,
        isDisabled
    } = useMetaConnectionFields(metaField, metaFieldType, context);

    // Button click handler
    const handleButtonClick = () => {
        if (hasConnectionError) {
            onMetaFieldChange(null); // Unbind on error
            return;
        }
        if (!isDisabled) setOpenMetaPopover(!openMetaPopover);
    };

    // Help text for parent
    useEffect(() => {
        if (onHelpTextChange) {
            onHelpTextChange({
                text: hasConnectionError ? __('Connection error: field not found', 'easy-architect') : null,
                isError: hasConnectionError
            });
        }
    }, [hasConnectionError, onHelpTextChange]);

    // Tooltip
    const tooltip = hasConnectionError
        ? __('Connection error: click to disconnect', 'easy-architect')
        : isConnected
            ? __('Connected: click to change', 'easy-architect')
            : isDisabled
                ? __('No meta fields available', 'easy-architect')
                : __('Connect to meta field', 'easy-architect');

    // Icon class
    let iconClass = 'easy-meta-button__icon ';
    if (isDisabled) {
        iconClass += 'easy-meta-button__icon--disabled';
    } else if (hasConnectionError) {
        iconClass += 'easy-meta-button__icon--error';
    } else if (isConnected) {
        iconClass += 'easy-meta-button__icon--connected';
    } else {
        iconClass += 'easy-meta-button__icon--inactive';
    }

    return (
        <>
            <Button
                onClick={handleButtonClick}
                className="easy-meta-button"
                variant="unstyled"
                disabled={isDisabled}
                title={tooltip}
            >
                <Dashicon
                    icon="database"
                    className={iconClass}
                />
            </Button>

            {openMetaPopover && !isDisabled && !hasConnectionError && (
                <Popover
                    position="middle center"
                    onClose={() => setOpenMetaPopover(false)}
                    anchor={null}
                    className="easy-meta-button__popover"
                >
                    <div className="easy-meta-button__popover">
                        <SelectControl
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                            label={__('Connect to Meta Field', 'easy-architect')}
                            value={metaField || ''}
                            options={[
                                { label: __('No connection', 'easy-architect'), value: '' },
                                ...compatibleFields.map(field => ({
                                    label: field.label,
                                    value: field.meta_key
                                }))
                            ]}
                            onChange={(value) => {
                                onMetaFieldChange(value || null);
                                setOpenMetaPopover(false);
                            }}
                        />
                    </div>
                </Popover>
            )}
        </>
    );
}
