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
import { EasyConnectionController, EasyNumberControl } from '../meta/components';

const OPERATIONS = [
    { label: '+', value: 'add' },
    { label: '−', value: 'subtract' },
    { label: '×', value: 'multiply' },
    { label: '÷', value: 'divide' },
    { label: 'mod', value: 'modulo' }
];

function calculateChainedResult(baseNumber, calculations) {
    if (!Array.isArray(calculations) || calculations.length === 0) {
        return baseNumber;
    }
    
    let result = Number(baseNumber) || 0;
    
    for (const calc of calculations) {
        const nextValue = Number(calc.value) || 0;
        switch (calc.operation) {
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

export default function Edit({ attributes, setAttributes, context, connections }) {
    const {
        calculations = [],
        displayFormat,
        customFormat,
        style
    } = attributes;

    const { number } = connections;
    const baseNumber = number.value ?? 0;
    
    // Add a calculation step
    const addCalculation = () => {
        setAttributes({
            calculations: [...calculations, { operation: 'add', value: 0 }]
        });
    };

    // Update calculation
    const updateCalculation = (idx, field, value) => {
        const updated = calculations.map((item, i) =>
            i === idx ? { ...item, [field]: value } : item
        );
        setAttributes({ calculations: updated });
    };

    // Remove calculation
    const removeCalculation = (idx) => {
        setAttributes({
            calculations: calculations.filter((_, i) => i !== idx)
        });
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

    const isValidSprintfFormat = (format) => {
        // Very basic check: must contain a valid placeholder like %d, %f, %s, etc.
        return /%(\d+\$)?[+-]?(?:\d+)?(?:\.\d+)?[dfs]/.test(format);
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

    // Calculate final result
    const result = formatNumberForDisplay(
        calculateChainedResult(baseNumber, calculations)
    );

    const blockProps = useBlockProps();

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
                <PanelBody title={__('Base Number', 'easy-architect')}>
                    <EasyConnectionController
                        label={__('Number', 'easy-architect')}
                        value={baseNumber}
                        onChange={(value) => setAttributes({ number: parseFloat(value) || 0 })}
                        connection={number}
                    />
                </PanelBody>

                <PanelBody title={__('Calculations', 'easy-architect')} initialOpen={false}>
                    {calculations.map((calc, idx) => (
                        <div key={idx} style={{ marginBottom: 16 }}>
                            <BaseControl __nextHasNoMarginBottom>
                                <ToggleGroupControl
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                    value={calc.operation}
                                    isBlock={false}
                                >
                                    {OPERATIONS.map(({ label, value }) => (
                                        <Button
                                            key={value}
                                            variant={calc.operation === value ? 'primary' : 'secondary'}
                                            onClick={() => updateCalculation(idx, 'operation', value)}
                                        >
                                            {label}
                                        </Button>
                                    ))}
                                    <Button
                                        icon="minus"
                                        variant="tertiary"
                                        onClick={() => removeCalculation(idx)}
                                        style={{ marginLeft: 8 }}
                                    />
                                </ToggleGroupControl>
                            </BaseControl>
                            <EasyNumberControl
                                label={__('Value', 'easy-architect')}
                                value={calc.value}
                                onChange={(value) => updateCalculation(idx, 'value', parseFloat(value) || 0)}
                            />
                        </div>
                    ))}
                    
                    <Button
                        icon="plus"
                        variant="secondary"
                        onClick={addCalculation}
                    >
                        {__('Add Calculation', 'easy-architect')}
                    </Button>
                </PanelBody>

                <PanelBody title={__('Display Format', 'easy-architect')} initialOpen={false}>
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