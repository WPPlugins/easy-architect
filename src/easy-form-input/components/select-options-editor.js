import { __ } from '@wordpress/i18n';
import {
    Button,
    TextControl,
    Icon,
    Flex,
    __experimentalGrid as Grid,
} from '@wordpress/components';
import { Fragment, useRef, useEffect } from '@wordpress/element';
import { seen, unseen, border, pin, closeSmall, chevronUp, chevronDown, plus } from '@wordpress/icons';

export default function SelectOptionsEditor({ attributes, setAttributes }) {
    const { options = [], multiple } = attributes;
    const listRef = useRef(null);

    //
    // Auto-scroll on add
    //
    useEffect(() => {
        if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight;
        }
    }, [options.length]);

    //
    // Keep `value` (stored in block attribute) in sync with the options array.
    // The block only stores selected indexes for the front-end renderer.
    //
    useEffect(() => {
        if (options.length === 0) return; // Prevent loop if no options

        const selectedIndexes = options
            .map((o, i) => (o.selected ? i : null))
            .filter(item => item !== null);

        const value = multiple ? selectedIndexes : selectedIndexes[0] ?? undefined;
        setAttributes({ value });

        // Reset selected column when switching to single mode
        if (!multiple && value !== undefined) {
            options.forEach((o) => o.selected = false );
            options[value].selected = true;
        }
    }, [options, multiple]);

    //
    // Update an option’s label or disabled state
    //
    const updateOption = (index, newData) => {
        const updated = [...options];
        updated[index] = { ...updated[index], ...newData };
        setAttributes({ options: updated });
    };

    //
    // Toggle selected state
    //
    const toggleSelected = (index) => {
        const updated = [...options];

        if (!multiple) {
            // single-select → clear all, toggle this one
            updated.forEach((o, i) => {
                o.selected = i === index ? !o.selected : false;
            });
        } else {
            // multi → toggle only this one
            updated[index].selected = !updated[index].selected;
        }

        setAttributes({ options: updated });
    };

    //
    // Move option up/down (no remapping needed!)
    //
    const moveOption = (index, direction) => {
        const newIndex = index + direction;
        if (newIndex < 0 || newIndex >= options.length) return;

        const updated = [...options];
        [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];

        setAttributes({ options: updated });
    };

    //
    // Remove option (no remapping needed!)
    //
    const removeOption = (index) => {
        const updated = options.filter((_, i) => i !== index);
        setAttributes({ options: updated });
    };

    //
    // Add option
    //
    const addOption = () => {
        setAttributes({
            options: [
                ...options,
                {
                    label: __('New Option', 'easy-architect') + ' ' + (options.length + 1),
                    disabled: false,
                    selected: false,
                },
            ],
        });
    };

    return (
        <>
            <Grid
                className="easy-architect-select-options-grid"
                gap={0}
                ref={listRef}
                templateColumns="10fr 1fr 1fr 1fr 1fr"
            >
                {options.map((option, index) => (
                    <Fragment key={index}>
                        <TextControl
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                            value={option.label}
                            disabled={option.disabled}
                            onChange={(v) => updateOption(index, { label: v })}
                        />

                        {/* Disabled */}
                        <Button
                            title={__('Disabled', 'easy-architect')}
                            style={{ height: 'auto', padding: 0 }}
                            variant="tertiary"
                            onClick={() =>
                                updateOption(index, { disabled: !option.disabled })
                            }
                        >
                            <Icon icon={option.disabled ? unseen : seen} />
                        </Button>

                        {/* Selected */}
                        <Button
                            title={__('Default Selected', 'easy-architect')}
                            style={{ height: 'auto', padding: 0 }}
                            variant="tertiary"
                            onClick={() => toggleSelected(index)}
                        >
                            <Icon icon={option.selected ? pin : border} />
                        </Button>

                        {/* Move up/down */}
                        <Flex direction="column" gap={0} justify="center">
                            <Button
                                style={{ height: 'auto', padding: 0, alignSelf: 'center' }}
                                variant="tertiary"
                                onClick={() => moveOption(index, -1)}
                                disabled={index === 0}
                            >
                                <Icon icon={chevronUp} size={20} />
                            </Button>

                            <Button
                                style={{ height: 'auto', padding: 0, alignSelf: 'center' }}
                                variant="tertiary"
                                onClick={() => moveOption(index, 1)}
                                disabled={index === options.length - 1}
                            >
                                <Icon icon={chevronDown} size={20} />
                            </Button>
                        </Flex>

                        {/* Remove */}
                        <Button
                            title={__('Remove Option', 'easy-architect')}
                            style={{ height: 'auto', padding: 0 }}
                            isDestructive
                            onClick={() => removeOption(index)}
                        >
                            <Icon icon={closeSmall} />
                        </Button>
                    </Fragment>
                ))}
            </Grid>

            <Button
                variant="primary"
                onClick={addOption}
                style={{ marginTop: '10px' }}
            >
                <Icon icon={plus} /> {__('Add Option', 'easy-architect')}
            </Button>
        </>
    );
}
