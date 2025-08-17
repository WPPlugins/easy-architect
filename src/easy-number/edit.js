import { __, sprintf } from '@wordpress/i18n';
import {
    useBlockProps,
    InspectorControls,
    BlockControls
} from '@wordpress/block-editor';
import {
    PanelBody,
    SelectControl,
    TextControl,
    ToolbarGroup,
    ToolbarButton,
    __experimentalToggleGroupControl as ToggleGroupControl,
    Button,
    BaseControl
} from '@wordpress/components';
import { useMetaConnection } from '../meta/hooks';
import EasyNumberControl from '../meta/components/easy-number-control';

const OPERATIONS = [
    { label: '+', value: 'add' },
    { label: '−', value: 'subtract' },
    { label: '×', value: 'multiply' },
    { label: '÷', value: 'divide' },
    { label: 'mod', value: 'modulo' }
];

function calculateChainedResult(numbers) {
    if (!Array.isArray(numbers) || numbers.length === 0) return '';
    let result = Number(numbers[0].value) || 0;
    for (let i = 0; i < numbers.length - 1; i++) {
        const { operation } = numbers[i];
        const nextValue = Number(numbers[i + 1].value) || 0;
        switch (operation) {
            case 'add': result += nextValue; break;
            case 'subtract': result -= nextValue; break;
            case 'multiply': result *= nextValue; break;
            case 'divide': result = nextValue !== 0 ? result / nextValue : '∞'; break;
            case 'modulo': result = nextValue !== 0 ? result % nextValue : '∞'; break;
            default: break;
        }
    }
    return result;
}

export default function Edit({ attributes, setAttributes, context }) {
    const {
        numbers = [
            { value: 0, operation: null }
        ],
        displayFormat,
        customFormat,
        style
    } = attributes;

    const blockProps = useBlockProps();

    // Meta connection for the first number only
    const numberConnection = useMetaConnection(
        'number',
        setAttributes,
        context
    );

    // Use meta value if connected, otherwise attribute
    const displayNumber = numberConnection.isConnected && numberConnection.value !== undefined
        ? numberConnection.value
        : numbers[0]?.value ?? 0;

    // Update a number's value
    const updateNumber = (idx, value) => {
        const updated = numbers.map((item, i) =>
            i === idx ? { ...item, value } : item
        );
        setAttributes({ numbers: updated });
    };

    // Update a number's operation
    const updateOperation = (idx, operation) => {
        const updated = numbers.map((item, i) =>
            i === idx ? { ...item, operation } : item
        );
        setAttributes({ numbers: updated });
    };

    // Add a new calculation step (default operation: add)
    const addNumber = () => {
        // Copy numbers array
        const updated = [...numbers];
        // Set operation of previous last item to 'add'
        if (updated.length > 0) {
            updated[updated.length - 1] = {
                ...updated[updated.length - 1],
                operation: 'add'
            };
        }
        // Push new last item with operation: null
        updated.push({ value: 0, operation: null });
        setAttributes({ numbers: updated });
    };

    // Remove a number (cannot remove the first)
    const removeNumber = (idx) => {
        if (numbers.length <= 1) return;
        const updated = numbers.filter((_, i) => i !== idx);
        // Ensure the new last item has operation: null
        if (updated.length > 0) {
            updated[updated.length - 1] = {
                ...updated[updated.length - 1],
                operation: null
            };
        }
        setAttributes({ numbers: updated });
    };

    const isValidSprintfFormat = (format) => {
        // Very basic check: must contain a valid placeholder like %d, %f, %s, etc.
        return /%(\d+\$)?[+-]?(?:\d+)?(?:\.\d+)?[dfs]/.test(format);
    };

    // Formatting helpers
    const formatNumberForDisplay = (value) => {
        if (value === undefined || value === null || value === '') {
            return __('No value', 'easy-architect');
        }
        let num = Number(value);
        if (isNaN(num)) return __('Invalid number', 'easy-architect');

        switch (displayFormat) {
            case 'integer':
                return Math.round(num);
            case 'decimal1':
                return num.toFixed(1);
            case 'decimal2':
                return num.toFixed(2);
            case 'custom':
                if (customFormat) {
                    if (!isValidSprintfFormat(customFormat)) {
                        return __('Invalid format string', 'easy-architect');
                    }
                    try {
                        return sprintf(customFormat, num);
                    } catch (e) {
                        return __('Invalid format string', 'easy-architect');
                    }
                }
                return num;
            case 'raw':
            default:
                return num;
        }
    };

    // Typography controls
    const fontWeight = style?.typography?.fontWeight || '400';
    const fontStyle = style?.typography?.fontStyle || 'normal';
    const isBold = fontWeight === '700' || fontWeight === 'bold';
    const isItalic = fontStyle === 'italic';

    const toggleBold = () => {
        const newWeight = isBold ? '400' : '700';
        setAttributes({
            style: {
                ...style,
                typography: {
                    ...style?.typography,
                    fontWeight: newWeight
                }
            }
        });
    };

    const toggleItalic = () => {
        const newStyle = isItalic ? 'normal' : 'italic';
        setAttributes({
            style: {
                ...style,
                typography: {
                    ...style?.typography,
                    fontStyle: newStyle
                }
            }
        });
    };

    // Prepare numbers array for calculation (first number uses meta if connected)
    const numbersForCalc = [
        { ...numbers[0], value: displayNumber },
        ...numbers.slice(1)
    ];

    // Calculate result
    const result = formatNumberForDisplay(
        calculateChainedResult(numbersForCalc)
    );

    return (
        <>
            <BlockControls group="inline">
                <ToolbarGroup>
                    <ToolbarButton
                        icon="editor-bold"
                        title={__('Bold', 'easy-architect')}
                        isActive={isBold}
                        onClick={toggleBold}
                    />
                    <ToolbarButton
                        icon="editor-italic"
                        title={__('Italic', 'easy-architect')}
                        isActive={isItalic}
                        onClick={toggleItalic}
                    />
                </ToolbarGroup>
            </BlockControls>

            <InspectorControls>
                <PanelBody title={__('Numbers & Calculations', 'easy-architect')}>
                    {/* First number (with meta connection) */}
                    <EasyNumberControl
                        label={__('Number', 'easy-architect')}
                        value={displayNumber}
                        onChange={(value) => updateNumber(0, value)}
                        metaField={numberConnection.metaKey}
                        onMetaFieldChange={numberConnection.onMetaFieldChange}
                        context={context}
                    />
                    {/* Additional calculation steps */}
                    {numbers.map((item, idx) => {
                        if (idx === 0) return null;
                        return (
                            <div key={idx} style={{ marginBottom: 16 }}>
                                <BaseControl __nextHasNoMarginBottom>
                                    <ToggleGroupControl
                                        __next40pxDefaultSize
                                        __nextHasNoMarginBottom
                                        value={numbers[idx - 1].operation}
                                        isBlock={false}
                                    >
                                        {OPERATIONS.map(({ label, value }) => (
                                            <Button
                                                key={value}
                                                value={value}
                                                variant={numbers[idx - 1].operation === value ? 'primary' : 'secondary'}
                                                onClick={() => updateOperation(idx - 1, value)}
                                            >
                                                {label}
                                            </Button>
                                        ))}
                                        {numbers.length > 1 && (
                                            <Button
                                                icon="minus"
                                                key="remove"
                                                title="Remove Operation"
                                                variant="tertiary"
                                                onClick={() => removeNumber(idx)}
                                                style={{ marginLeft: 8 }}
                                            >
                                            </Button>
                                        )}
                                    </ToggleGroupControl>
                                </BaseControl>
                                <EasyNumberControl
                                    label={__('Number', 'easy-architect')}
                                    value={item.value}
                                    onChange={(value) => updateNumber(idx, value)}
                                />
                            </div>
                        );
                    })}
                    <Button
                        icon="plus"
                        variant="secondary"
                        onClick={addNumber}
                        style={{ marginTop: 8 }}
                    >
                        {__('Calculation', 'easy-architect')}
                    </Button>
                </PanelBody>
                <PanelBody title={__('Display Format', 'easy-architect')}>
                    <SelectControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Format', 'easy-architect')}
                        value={displayFormat}
                        options={[
                            { label: __('Raw', 'easy-architect'), value: 'raw' },
                            { label: __('Integer', 'easy-architect'), value: 'integer' },
                            { label: __('1 Decimal', 'easy-architect'), value: 'decimal1' },
                            { label: __('2 Decimals', 'easy-architect'), value: 'decimal2' },
                            { label: __('Custom (sprintf)', 'easy-architect'), value: 'custom' }
                        ]}
                        onChange={(value) => setAttributes({ displayFormat: value })}
                    />
                    {displayFormat === 'custom' && (
                        <TextControl
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                            label={__('Custom Format', 'easy-architect')}
                            value={customFormat}
                            onChange={(value) => setAttributes({ customFormat: value })}
                            help={__('Use sprintf format, e.g. "Value: %.2f €"', 'easy-architect')}
                            placeholder="%.2f"
                        />
                    )}
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <span className="easy-number-display">
                    {result}
                </span>
            </div>
        </>
    );
}