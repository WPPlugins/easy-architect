import { useBlockProps } from '@wordpress/block-editor';
import { cleanForSlug } from '@wordpress/url';
import { ACCEPT_PRESETS } from './constants';

// ------------------------------------------------------------
// Helper: Build final accept string from selected IDs
// ------------------------------------------------------------
const buildAccept = (ids = []) => {
    return ACCEPT_PRESETS
        .filter((p) => ids.includes(p.id))
        .flatMap((p) => p.items)       // items is now an array
        .join(',');
};

// ------------------------------------------------------------
// Component
// ------------------------------------------------------------
export default function save({ attributes }) {
    const { 
        inputType, fieldId, inputId, isInputGroup, label, value, placeholder, accept,
        min, max, step, rows, required, multiple, checked,
        options = [], visibilityId, visibilityValue
    } = attributes;
    
    const isInput = !['textarea', 'select'].includes(inputType);
    const isButton = ['submit', 'reset'].includes(inputType);
    const isSelect = inputType === 'select';
    const isTextarea = inputType === 'textarea';
    const isFile = inputType === 'file';
    const isConditional = visibilityId && visibilityValue !== '';

    // Use semantic name from label/placeholder, fallback to inputId
    const name = cleanForSlug(label) ||
           cleanForSlug(placeholder) ||
           inputId;
    
    const isArray = multiple || isInputGroup;
    const finalName = isArray ? `${name}[]` : name;

    const blockProps = useBlockProps.save({
        ...(isInput && { type: inputType }),
        id: !isInputGroup ? fieldId : undefined,
        ...(!isButton && { name: finalName }),
        ...(placeholder && { placeholder }),
        ...(accept && { accept: buildAccept(accept) }),
        ...(min && { min }),
        ...(max && { max }),
        ...(step && { step }),
        ...(rows && { rows }),
        required,
        multiple,
        checked,
        ...(isConditional && { 'data-visibility-id': visibilityId, 'data-visibility-value': visibilityValue, style: 'display:none' }),
    });

    return (
        <>
            {isSelect && (
                <select {...blockProps}>
                    {options?.map((option, i) => {
                        return (
                            <option
                                key={i}
                                value={i === 0 && required ? "" : undefined}
                                selected={option.selected || undefined} 
                                disabled={option.disabled || undefined}
                            >
                                {option.label}
                            </option>
                        );
                    })}
                </select>
            )}

            {isTextarea && (
                <textarea {...blockProps} value={value ?? ''}></textarea>
            )}

            {isInput && (
                <input {...blockProps} value={value} />
            )}

            {isFile && accept && (
                <input
                    type="hidden"
                    name={`${name}__accept`}
                    value={accept}
                />
            )}
        </>
    );
}
