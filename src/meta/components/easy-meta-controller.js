/* WordPress dependencies */
import { __ } from '@wordpress/i18n';
import { useSelect } from '@wordpress/data';
import { Flex } from '@wordpress/components';

/* Internal control components */
import EasyNumberControl from './easy-number-control';
import EasyTextControl from './easy-text-control';
import EasyDateTimeControl from './easy-date-time-control';
import EasyImageControl from './easy-image-control';
import EasyGalleryControl from './easy-gallery-control';
import EasyUnitControl from './easy-unit-control';

/* Meta field utilities */
import { getDefaultConstraints } from '../constants';
import { STORE_KEY } from '../store/meta-fields-store';

/**
 * Universal Meta Field Controller for Sidebar Plugin
 * 
 * Provides a unified interface for editing meta fields in the sidebar,
 * with automatic connection detection and constraint handling.
 * 
 * Features:
 * - Auto-selects appropriate control component based on field type
 * - Shows connection status and highlights when used by selected block
 * - Merges constraints from store with type defaults
 * - Clean, label-less controls for compact sidebar display
 * - Visual connection indicators with active states
 * 
 * Usage:
 * ```javascript
 * <EasyMetaController
 *     label="Movie Rating"
 *     value={4.5}
 *     onChange={updateValue}
 *     metaKeyController="movie_rating"
 *     type="number"
 * />
 * ```
 * 
 * @param {Object} props - Component props
 * @param {string} props.label - Human-readable field label
 * @param {any} props.value - Current meta field value
 * @param {Function} props.onChange - Value change handler
 * @param {string} props.metaKeyController - Meta field key for store lookups
 * @param {string} props.type - Field type ('text', 'number', 'datetime', 'image', 'unit')
 */
export default function EasyMetaController({ 
    label, 
    value, 
    onChange,
    metaKeyController,
    type = 'text',
}) {
    /* === STORE DATA === */
    
    // Get current block selection for connection highlighting
    const { clientId } = useSelect((select) => ({
        clientId: select('core/block-editor').getSelectedBlockClientId()
    }), []);
    
    // Get connection and constraint data from store
    const { connections, isUsedBySelected, metaConstraints } = useSelect((select) => ({
        // All blocks connected to this meta field
        connections: select(STORE_KEY)?.getMetaFieldConnections(metaKeyController) || [],
        
        // Whether the currently selected block uses this field
        isUsedBySelected: select(STORE_KEY)?.isMetaFieldUsedBySelectedBlock(metaKeyController, clientId) || false,
        
        // Merged constraints from all connected blocks
        metaConstraints: select(STORE_KEY)?.getMetaFieldConstraints(metaKeyController) || {}
    }), [metaKeyController, clientId]);

    /* === CONFIGURATION === */
    
    // Merge store constraints with type defaults
    const finalConstraints = {
        ...getDefaultConstraints(type),
        ...metaConstraints,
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

    /* === STYLING === */
    
    // Dynamic CSS classes based on connection state
    const controllerClasses = [
        'easy-controller',
        'easy-meta-controller',
        isUsedBySelected ? 'easy-meta-controller--highlighted' : ''
    ].filter(Boolean).join(' ');

    const badgeClasses = [
        'easy-connection-badge',
        'easy-meta-controller__connections',
        isUsedBySelected ? 'easy-connection-badge--active easy-meta-controller__connections--active' : ''
    ].filter(Boolean).join(' ');

    /* === CONTROL PROPS === */
    
    // Prepare props for the control component
    const controlProps = {
        value,
        onChange,
        disabled: false,
        constraints: finalConstraints,
        // Note: No label/help props = clean, compact display
    };

    // Add type-specific props
    if (type === 'datetime') {
        controlProps.popoverLabel = label;
    }

    /* === RENDER === */
    
    return (
        <div className={controllerClasses}>
            <Flex direction="column" gap={1}>
                
                {/* Header: Label and connection status */}
                <Flex align="center" justify="space-between" gap={1}>
                    <span className="easy-label easy-meta-controller__label">
                        {label}
                    </span>
                    
                    {/* Connection indicator badge */}
                    {connections?.length > 0 && (
                        <span className={badgeClasses}>
                            {`${connections.length} ${__('connected', 'easy-architect')}`}
                        </span>
                    )}
                </Flex>
                
                {/* Universal control component */}
                <ControlComponent {...controlProps} />
                
            </Flex>
        </div>
    );
}