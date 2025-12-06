import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { cleanForSlug } from '@wordpress/url';

export default function save({ attributes }) {

    const { content, fieldId, isInputGroup, required } = attributes;

    const labelText = content || __('Label', 'easy-architect');
    const finalLabel = required ? `${labelText} *` : labelText;

    const blockProps = useBlockProps.save({
        ...(isInputGroup ? {} : { htmlFor: fieldId }),
    });

    const Tag = isInputGroup ? 'legend' : 'label';

    return (
        <>
            <Tag {...blockProps}>{finalLabel}</Tag>
            {/* Hidden descriptive label */}
            <input
                type="hidden"
                name={`${cleanForSlug(content)}__label`}
                value={labelText}
            />
        </>
    );
}