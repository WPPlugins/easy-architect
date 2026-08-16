/* WordPress dependencies */
import { __ } from '@wordpress/i18n';
import { Popover, Button, Dashicon, SelectControl } from '@wordpress/components';
import { useState, useEffect } from '@wordpress/element';
import { useMetaConnectionFields } from '../hooks';

/**
 * Simple Meta Field Connection Button
 * 
 * A compact button component for connecting individual block attributes to meta fields.
 * Provides a single-click interface with popover selection for simple connection scenarios.
 * 
 * Features:
 * - Database icon with visual state indicators
 * - Click-to-connect popover with field selection
 * - Error handling and user feedback
 * - Disabled state for unavailable connections
 * - Optional help text integration for parent components
 * 
 * Visual States:
 * - Inactive: Gray database icon (no connection)
 * - Connected: Blue/purple database icon (field connected)
 * - Error: Red database icon (connection broken)
 * - Disabled: Muted icon (no compatible fields)
 * 
 * Usage:
 * ```javascript
 * <EasyConnectionButton
 *     metaField={attributes.metadata?.bindings?.content?.args?.key}
 *     onMetaFieldChange={(metaKey) => handleConnectionChange(metaKey)}
 *     metaFieldType="text"
 *     context={context}
 * />
 * ```
 * 
 * @param {Object} props - Component props
 * @param {string|null} props.metaField - Currently connected meta field key
 * @param {Function} props.onMetaFieldChange - Handler for connection changes
 * @param {string} props.metaFieldType - Type of meta field to filter ('text', 'number', etc.)
 * @param {Function} props.onHelpTextChange - Optional callback for parent help text updates
 * @param {Object} props.context - Block context (postId, postType) for meta field lookup
 */
export default function EasyConnectionButton({
    metaField,
    onMetaFieldChange,
    metaFieldType = 'number',
    onHelpTextChange,
    context
}) {
    /* === STATE === */
    
    const [openMetaPopover, setOpenMetaPopover] = useState(false);

    /* === META FIELD DATA === */
    
    // Get compatible fields and connection status
    const {
        compatibleFields,
        isConnected,
        hasConnectionError,
        isDisabled
    } = useMetaConnectionFields(metaField, metaFieldType, context);

    /* === EVENT HANDLERS === */
    
    /**
     * Handle button click - opens popover or disconnects on error
     */
    const handleButtonClick = () => {
        if (hasConnectionError) {
            // Error state: clicking disconnects the broken field
            onMetaFieldChange(null);
            return;
        }
        
        // Normal state: toggle popover if fields are available
        if (!isDisabled) {
            setOpenMetaPopover(!openMetaPopover);
        }
    };

    /**
     * Handle field selection from popover
     */
    const handleFieldSelection = (value) => {
        onMetaFieldChange(value || null);
        setOpenMetaPopover(false);
    };

    /* === PARENT INTEGRATION === */
    
    // Update parent component with help text when connection state changes
    useEffect(() => {
        if (onHelpTextChange) {
            onHelpTextChange({
                text: hasConnectionError ? __('Connection error: field not found', 'easy-architect') : null,
                isError: hasConnectionError
            });
        }
    }, [hasConnectionError, onHelpTextChange]);

    /* === UI CONFIGURATION === */
    
    /**
     * Generate tooltip text based on current connection state
     */
    const getTooltipText = () => {
        if (hasConnectionError) {
            return __('Connection error: click to disconnect', 'easy-architect');
        }
        if (isConnected) {
            return __('Connected: click to change', 'easy-architect');
        }
        if (isDisabled) {
            return __('No meta fields available', 'easy-architect');
        }
        return __('Connect to meta field', 'easy-architect');
    };

    /**
     * Generate dynamic CSS classes for the database icon based on connection state
     */
    const getIconClasses = () => {
        const baseClasses = ['easy-icon', 'easy-connection-button__icon'];
        
        // Add state-specific classes
        if (isDisabled) {
            baseClasses.push('easy-icon--disabled', 'easy-connection-button__icon--disabled');
        } else if (hasConnectionError) {
            baseClasses.push('easy-icon--error', 'easy-connection-button__icon--error');
        } else if (isConnected) {
            baseClasses.push('easy-icon--connected', 'easy-connection-button__icon--connected');
        } else {
            baseClasses.push('easy-icon--inactive', 'easy-connection-button__icon--inactive');
        }
        
        return baseClasses.join(' ');
    };

    /**
     * Generate select control options for the popover
     */
    const getSelectOptions = () => [
        { label: __('No connection', 'easy-architect'), value: '' },
        ...compatibleFields.map(field => ({
            label: field.label,
            value: field.meta_key
        }))
    ];

    /* === RENDER === */
    
    return (
        <>
            {/* Connection Button */}
            <Button
                onClick={handleButtonClick}
                className="easy-connection-button"
                variant="unstyled"
                disabled={isDisabled}
                title={getTooltipText()}
            >
                <Dashicon
                    icon="database"
                    className={getIconClasses()}
                />
            </Button>

            {/* Field Selection Popover */}
            {openMetaPopover && !isDisabled && !hasConnectionError && (
                <Popover
                    position="middle center"
                    onClose={() => setOpenMetaPopover(false)}
                    anchor={null}
                    className="easy-popover"
                >
                    <SelectControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Connect to Meta Field', 'easy-architect')}
                        value={metaField || ''}
                        options={getSelectOptions()}
                        onChange={handleFieldSelection}
                    />
                </Popover>
            )}
        </>
    );
}
