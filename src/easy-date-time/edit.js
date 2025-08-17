import { __ } from '@wordpress/i18n';
import { 
    useBlockProps, 
    InspectorControls,
    BlockControls 
} from '@wordpress/block-editor';
import { 
    PanelBody, 
    SelectControl, 
    TextControl, 
    ToggleControl,
    ToolbarGroup,
    ToolbarButton
} from '@wordpress/components';
import { dateI18n, getSettings } from '@wordpress/date';

// Import your existing components
import EasyDateTimeSelect from '../meta/components/easy-date-time-select';
import { useMetaConnection } from '../meta/hooks';

export default function Edit({ attributes, setAttributes, context }) {
    const { 
        datetime,
        displayFormat, 
        customFormat, 
        showRelative,
        style
    } = attributes;

    const blockProps = useBlockProps();
 
    // Get connection info and handlers
    const datetimeConnection = useMetaConnection(
        'datetime',
        setAttributes,
        context
    );
    
    const displayDatetime = datetimeConnection.isConnected && datetimeConnection.value !== undefined
        ? datetimeConnection.value
        : datetime;
    
    // Helper to get current typography values
    const getCurrentTypography = () => ({
        fontWeight: style?.typography?.fontWeight || '400',
        fontStyle: style?.typography?.fontStyle || 'normal'
    });

    // Check if currently bold/italic
    const { fontWeight, fontStyle } = getCurrentTypography();
    const isBold = fontWeight === '700' || fontWeight === 'bold';
    const isItalic = fontStyle === 'italic';

    // Toggle bold function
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

    // Toggle italic function  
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

    // Format date value for display
    const formatDateForDisplay = (value) => {
        if (!value) return __('Select date & time', 'easy-architect');
        
        try {
            const dateObj = new Date(value);
            if (isNaN(dateObj)) {
                return __('Invalid date', 'easy-architect');
            }

            if (showRelative) {
                const timestamp = Math.floor(dateObj.getTime() / 1000);
                const now = Math.floor(Date.now() / 1000);
                const diff = now - timestamp;
                const days = Math.floor(diff / (60 * 60 * 24));
                
                if (days === 0) return __('Today', 'easy-architect');
                if (days === 1) return __('Yesterday', 'easy-architect');
                if (days === -1) return __('Tomorrow', 'easy-architect');
                if (days > 0) return sprintf(__('%d days ago', 'easy-architect'), days);
                if (days < 0) return sprintf(__('In %d days', 'easy-architect'), Math.abs(days));
            }

            // Format based on displayFormat
            const settings = getSettings();
            let format;

            switch (displayFormat) {
                case 'date':
                    format = settings.formats.date;
                    break;
                case 'time':
                    format = settings.formats.time;
                    break;
                case 'custom':
                    format = customFormat || `${settings.formats.date} ${settings.formats.time}`;
                    break;
                case 'datetime':
                default:
                    format = `${settings.formats.date} ${settings.formats.time}`;
                    break;
            }
            
            return dateI18n(format, dateObj);
            
        } catch (error) {
            return __('Invalid date format', 'easy-architect');
        }
    };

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
                <PanelBody title={__('Date & Time', 'easy-architect')}>
                    <EasyDateTimeSelect
                        label={__('Date & Time', 'easy-architect')}
                        value={displayDatetime}
                        onChange={(value) => setAttributes({ datetime: value })}
                        metaField={datetimeConnection.metaKey}
                        onMetaFieldChange={datetimeConnection.onMetaFieldChange}
                        context={context}
                    />
                </PanelBody>

                <PanelBody title={__('Display Options', 'easy-architect')}>
                    <SelectControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Display As', 'easy-architect')}
                        value={displayFormat}
                        options={[
                            { label: __('Date & Time', 'easy-architect'), value: 'datetime' },
                            { label: __('Date Only', 'easy-architect'), value: 'date' },
                            { label: __('Time Only', 'easy-architect'), value: 'time' },
                            { label: __('Custom Format', 'easy-architect'), value: 'custom' }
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
                            help={__('PHP date format. Example: Y-m-d H:i:s', 'easy-architect')}
                            placeholder="Y-m-d H:i"
                        />
                    )}

                    {displayFormat !== 'time' && (
                        <ToggleControl
                            __nextHasNoMarginBottom
                            label={__('Show Relative Time', 'easy-architect')}
                            checked={showRelative}
                            onChange={(value) => setAttributes({ showRelative: value })}
                            help={__('Display "2 days ago" instead of the actual date', 'easy-architect')}
                        />
                    )}
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <time 
                    className="easy-date-time-display"
                    dateTime={displayDatetime}
                >
                    {formatDateForDisplay(displayDatetime)}
                </time>
            </div>
        </>
    );
}