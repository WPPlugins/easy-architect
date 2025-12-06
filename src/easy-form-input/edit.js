import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InspectorControls,
    store as blockEditorStore,
} from '@wordpress/block-editor';
import { useEffect, useState, useRef } from '@wordpress/element';
import { useDispatch } from '@wordpress/data';
import { useInstanceId } from '@wordpress/compose';

/** Internal Dependencies */
import { FieldSettings, ConditionSettings } from './components';
import './editor.scss';

export default function Edit({ attributes, setAttributes, context, clientId }) {

    const {
        inputType, value, placeholder,
        min, max, step, rows, required, multiple, checked,
        options = [], visibilityId, visibilityValue
    } = attributes;

    const [index, setIndex] = useState();
    const prevIndex = useRef();

    const isInput = !['textarea', 'select'].includes(inputType);
    const isButton = ['submit', 'reset'].includes(inputType);
    
    // Access special non-persistent attribute changes API to prevent dirty state
    const { __unstableMarkNextChangeAsNotPersistent, updateBlockAttributes } = useDispatch(blockEditorStore);
    const { fieldId, label, isInputGroup, inputBlocks } = context;
    
    // Generate unique input ID based on input type
    const inputId = useInstanceId(Edit, inputType);

    // (1) Find current index when block order changes
    useEffect(() => {
        const newIndex = inputBlocks.findIndex(b => b.clientId === clientId);
        setIndex(newIndex);
    }, [inputBlocks, clientId]);

    // (2) Rewrite referencing blocks when my index changes
    useEffect(() => {
        if (index === undefined) return;

        if (prevIndex.current === undefined) {
            prevIndex.current = index;
            return;
        }

        if (index !== prevIndex.current) {
            const referencingBlocksClientIds = inputBlocks
                .filter(block => block.attributes.visibilityId === String(prevIndex.current))
                .map(block => block.clientId);

            updateBlockAttributes(referencingBlocksClientIds, {
                visibilityId: String(index),
            });

            prevIndex.current = index;
        }
    }, [index]);

    // Sync Editor input names / only UI - Bonus :)
    useEffect(() => {
        const ucfirst = (str = '') => str.charAt(0).toUpperCase() + str.slice(1);
        __unstableMarkNextChangeAsNotPersistent();
        setAttributes({
            metadata: {
                ...attributes.metadata,
                name: 'Input - ' + ucfirst(inputType),
            },
        });
    }, [inputType]);

    // Sync ID
    useEffect(() => {
        __unstableMarkNextChangeAsNotPersistent();
        setAttributes({ fieldId });
    }, [fieldId]);
    
    // Sync inputId
    useEffect(() => {
        __unstableMarkNextChangeAsNotPersistent();
        setAttributes({ inputId });
    }, [inputId]);

    // Sync isInputGroup
    useEffect(() => {
        __unstableMarkNextChangeAsNotPersistent();
        setAttributes({ isInputGroup });
    }, [isInputGroup]);

    // Sync Label
    useEffect(() => {
        __unstableMarkNextChangeAsNotPersistent();
        setAttributes({ label });
    }, [label]);

    const prevent = (e) => e.preventDefault();

    // shared editor-block props
    const blockProps = useBlockProps({
        ...(isInput && {type: inputType}),
        ...(placeholder && { placeholder }),
        ...(min && { min }),
        ...(max && { max }),
        ...(step && { step }),
        ...(rows && { rows }),
        required,
        multiple,
        checked,
        readOnly: true,
        onClick: prevent,
        onChange: prevent,
        onKeyDown: prevent,
        ...(visibilityId && { style: {opacity: '0.33', backgroundColor: 'white' } })
    });

    return (
        <>
            <InspectorControls>
                <FieldSettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                />
                <ConditionSettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                    inputBlocks={inputBlocks}
                    index={index}
                />
            </InspectorControls>

            {inputType === 'select' && (
                <select {...blockProps} value={value}>
                    {options?.map((option, i) => {
                        return (
                            <option
                                key={i}
                                value={String(i)}
                                disabled={option.disabled || undefined}
                            >
                                {option.label}
                            </option>
                        );
                    })}
                </select>
            )}

            {inputType === 'textarea' && (
                <textarea {...blockProps} value={value ?? ''}></textarea>
            )}

            {isInput && (
                <input {...blockProps} value={isButton ? value ?? undefined : value ?? ''} />
            )}
        </>
    );
}
