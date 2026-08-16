import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InspectorControls,
} from '@wordpress/block-editor';
import { useEffect } from '@wordpress/element';
import { useDispatch } from '@wordpress/data';
import { 
    PanelBody,
    __experimentalInputControl as InputControl,
} from '@wordpress/components';

export default function Edit({attributes, setAttributes, context}) {

    const { content } = attributes;

    // Access special non-persistent attribute changes API to prevent dirty state
    const { __unstableMarkNextChangeAsNotPersistent } = useDispatch('core/block-editor');
    const { fieldId, isInputGroup, required } = context;

    const prevent = (e) => e.preventDefault();

    // Sync parent ID
    useEffect(() => {
         __unstableMarkNextChangeAsNotPersistent();
        setAttributes({ fieldId });
    }, [fieldId]);
    
    // Sync inputType
    useEffect(() => {
         __unstableMarkNextChangeAsNotPersistent();
        setAttributes({ isInputGroup });
    }, [isInputGroup]);
    
    // Sync required
    useEffect(() => {
         __unstableMarkNextChangeAsNotPersistent();
        setAttributes({ required });
    }, [required]);

    const Tag = isInputGroup ? 'legend' : 'label';

    const blockProps = useBlockProps({
        ...(isInputGroup ? {} : { htmlFor: fieldId }),
        onClick: prevent,
        onChange: prevent,
        onKeyDown: prevent,
    });

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Settings', 'easy-architect')}>
                    <InputControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Label', 'easy-architect')}
                        value={content}
                        placeholder={__('Label', 'easy-architect')}
                        onChange={(v) => setAttributes({ content: v })}
                    />
                </PanelBody>
            </InspectorControls>
            
            <Tag {...blockProps}>
                {content || __('Label', 'easy-architect')}
                {required && ' *'}
            </Tag>
        </>
    );
}
