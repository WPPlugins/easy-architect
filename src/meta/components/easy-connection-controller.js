/* WordPress dependencies */
import { useState } from '@wordpress/element';
import { Flex } from '@wordpress/components';

/* Internal control components */
import EasyConnectionButton from './easy-connection-button';
import EasyNumberControl from './easy-number-control';
import EasyTextControl from './easy-text-control';
import EasyDateTimeControl from './easy-date-time-control';
import EasyImageControl from './easy-image-control';
import EasyGalleryControl from './easy-gallery-control';
import EasyUnitControl from './easy-unit-control';

/* Meta field utilities */
import { getDefaultConstraints } from '../constants';

/**
 * Universal Meta Field Connection Controller
 * 
 * A wrapper component that combines any control type with meta field connection capabilities.
 * Provides a unified interface for block editor controls with optional meta field binding.
 * 
 * Features:
 * - Universal control component mapping based on field type
 * - Integrated connection button with visual state indicators
 * - Smart constraint merging (defaults + connection-specific)
 * - Dynamic help text with connection status
 * - Error state handling and user feedback
 * - Automatic control disabling when connected to meta fields
 * 
 * Usage:
 * ```javascript
 * <EasyConnectionController
 *     label="Partial Fill"
 *     value={attributes.partialFill}
 *     onChange={(value) => setAttributes({ partialFill: value })}
 *     connection={partialFillConnection}
 * />
 * ```
 * 
 * @param {Object} props - Component props
 * @param {string} props.label - Human-readable field label
 * @param {any} props.value - Current field value
 * @param {Function} props.onChange - Value change handler
 * @param {boolean} [props.disabled=false] - Whether the control is disabled
 * @param {string} [props.help] - Static help text for the field
 * @param {Object} props.connection - Meta connection object from useMetaConnection hook
 */
export default function EasyConnectionController({ 
    label, 
    value, 
    onChange,
    disabled = false,
    help,
    connection,
}) {
    /* === STATE === */
    
    // Track meta connection help text (errors, status updates)
    const [metaHelpInfo, setMetaHelpInfo] = useState(null);

    /* === CONNECTION DATA === */
    
    // Extract connection properties
    const {
        type,                   // Field type ('text', 'number', etc.)
        metaKey,                // Connected meta field key (if any)
        metaLabel,              // Human-readable meta field label
        isConnected,            // Connection status
        onMetaFieldChange,      // Connection change handler
        constraints,            // Connection-specific constraints
        context                 // Block context for meta operations
    } = connection;
    
    /* === CONFIGURATION === */
    
    // Merge default constraints with connection-specific ones
    const finalConstraints = {
        ...getDefaultConstraints(type),
        ...constraints,
    };

    /**
     * Get the appropriate control component for the field type
     * Maps field types to their corresponding React components
     */
    const getControlComponent = (fieldType) => {
        switch (fieldType) {
            case 'number': 
                return EasyNumberControl;
            case 'text': 
                return EasyTextControl;
            case 'datetime': 
                return EasyDateTimeControl;
            case 'image': 
                return EasyImageControl;
            case 'gallery':
                return EasyGalleryControl;
            case 'unit': 
                return EasyUnitControl;
            default: 
                return EasyTextControl;
        }
    };

    const ControlComponent = getControlComponent(type);

    /* === HELP TEXT LOGIC === */
    
    /**
     * Generate dynamic help text based on connection state and user input
     * Priority: Meta errors > Connection status > Static help
     */
    const generateHelpText = () => {
        // Meta connection errors take highest priority
        if (metaHelpInfo?.text) {
            return metaHelpInfo.text;
        }
        
        // Show connection status when connected
        if (isConnected && metaLabel) {
            const connectedText = `Connected to ${metaLabel}`;
            // Combine with existing help text if present
            return help ? `${help}\n${connectedText}` : connectedText;
        }
        
        // Fallback to static help text
        return help;
    };

    const finalHelpText = generateHelpText();

    /* === CONTROL PROPS === */
    
    // Prepare props for the universal control component
    const controlProps = {
        value,
        onChange,
        disabled: disabled || isConnected, // Disable when connected (meta drives the value)
        constraints: finalConstraints,
        help: finalHelpText,
    };

    // Add type-specific props
    if (type === 'datetime') {
        controlProps.popoverLabel = label;
    }

    // Add error styling for help text when meta connection has issues
    if (metaHelpInfo?.isError) {
        controlProps.helpError = true;
    }

    /* === RENDER === */
    
    return (
        <div className="easy-controller easy-connection-controller">
            <Flex direction="column" gap={1}>
                
                {/* Header: Label and connection button */}
                <Flex align="center" justify="flex-start" gap={1}>
                    <span className="easy-label easy-connection-controller__label">
                        {label}
                    </span>
                    
                    {/* Meta field connection button */}
                    <EasyConnectionButton 
                        metaField={metaKey}
                        onMetaFieldChange={onMetaFieldChange}
                        metaFieldType={type}
                        onHelpTextChange={setMetaHelpInfo}
                        context={context}
                    />
                </Flex>
                
                {/* Universal control component */}
                <ControlComponent {...controlProps} />
                
            </Flex>
        </div>
    );
}