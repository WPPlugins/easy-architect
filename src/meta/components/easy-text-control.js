/* WordPress dependencies */
import { TextControl } from '@wordpress/components';
import { useCallback } from '@wordpress/element';

/* Internal dependencies */
import EasyControlWrapper from './easy-control-wrapper';

/**
 * EasyTextControl - Text input with meta field integration
 */
export default function EasyTextControl({ 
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
    // Memoize the render function to prevent recreation on each render
    const renderTextControl = useCallback(({ disabled: inheritedDisabled }) => (
        <TextControl
            __next40pxDefaultSize={true}
            __nextHasNoMarginBottom={true}
            label=""  // Label is handled by wrapper
            value={value || ''}
            onChange={onChange}
            disabled={disabled || inheritedDisabled}
        />
    ), [value, onChange, disabled]);

    return (
        <EasyControlWrapper
            label={label}
            help={help}
            metaField={metaField}
            onMetaFieldChange={onMetaFieldChange}
            metaFieldType="text"
            metaKeyController={metaKeyController}
            context={context}
        >
            {renderTextControl}
        </EasyControlWrapper>
    );
}