import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    TextControl,
    SelectControl,
} from '@wordpress/components';
import { useMemo, useState } from '@wordpress/element';
import { INPUT_ATTRIBUTES } from '../constants';

// ------------------------------------------------------------
// ConditionSettings Component
// ------------------------------------------------------------
export default function ConditionSettings({ attributes, setAttributes, inputBlocks, index }) {
    const { visibilityId, visibilityValue } = attributes;
    const [visibilityType, setVisibilityType] = useState(
        inputBlocks[visibilityId]?.attributes?.inputType
    );

    // Build the list of possible fields to trigger conditional visibility
    const EXCLUDED_TRIGGER_TYPES = ['hidden', 'reset', 'submit', 'file'];

    const triggerOptions = useMemo(() => {
        const none = {
            label: __('none (always visible)', 'easy-architect'),
            value: '',
        };
        const inputs = inputBlocks
            .map((block, idx) => {
                const { label, inputType, placeholder, value } = block.attributes || {};
                return {
                    value: idx,
                    label: [label || placeholder, inputType, value].filter(Boolean).join(' - '),
                    inputType,
                };
            })
            .filter(
                (block) =>
                    block.value !== index &&
                    !EXCLUDED_TRIGGER_TYPES.includes(block.inputType)
            );
        return [none, ...inputs];
    }, [inputBlocks, index]);

    // Handle change of the "Toggle Visibility by" select
    const handleTriggerChange = (selectedIndex) => {
        if (selectedIndex === '') {
            setAttributes({
                visibilityId: undefined,
                visibilityValue: undefined,
            });
            setVisibilityType(undefined);
            return;
        }
        const { value, inputType, options } = inputBlocks[selectedIndex]?.attributes || {};
        setAttributes({
            visibilityId: selectedIndex,
            visibilityValue: inputType === 'select' ? options?.[0]?.label || '' : value,
        });
        setVisibilityType(inputType);
    };

    // Show select for trigger value if the trigger is a select field
    const showSelectOptions = visibilityType === 'select';

    // Show text input for trigger value if not a select and the input type supports a value
    const showValueInput =
        visibilityType &&
        !showSelectOptions &&
        (!INPUT_ATTRIBUTES[visibilityType]?.includes('value') || false);

    // Build options for the trigger value select (when trigger is a select field)
    const selectOptions = () => {
        if (visibilityType !== 'select') return [];
        const block = inputBlocks[visibilityId];
        const options = block?.attributes?.options || [];
        return options.map((option) => ({
            label: option.label,
            value: option.label,
        }));
    };

    return (
        <PanelBody title={__('Condition', 'easy-architect')} initialOpen={!!visibilityId}>
            {/* Field to select which input controls visibility */}
            <SelectControl
                __next40pxDefaultSize
                __nextHasNoMarginBottom
                label={__('Toggle Visibility by', 'easy-architect')}
                options={triggerOptions}
                value={visibilityId}
                onChange={handleTriggerChange}
            />

            {/* Text input for trigger value (if not a select) */}
            {showValueInput && (
                <TextControl
                    __nextHasNoMarginBottom
                    __next40pxDefaultSize
                    label={__('Trigger Value', 'easy-architect')}
                    value={visibilityValue || ''}
                    onChange={(v) => setAttributes({ visibilityValue: v })}
                />
            )}

            {/* Select input for trigger value (if trigger is a select) */}
            {showSelectOptions && (
                <SelectControl
                    __next40pxDefaultSize
                    __nextHasNoMarginBottom
                    label={__('Trigger Option', 'easy-architect')}
                    options={selectOptions()}
                    value={visibilityValue || ''}
                    onChange={(v) => setAttributes({ visibilityValue: v })}
                />
            )}
        </PanelBody>
    );
}