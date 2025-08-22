import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import { useEntityProp } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';

/* Internal dependencies */
import EasyMetaController from './easy-meta-controller';
import { STORE_KEY } from '../store/meta-fields-store';

/**
 * Meta Fields List for Sidebar Plugin
 * 
 * Renders all registered meta fields for the current post type as editable controls.
 * Each field is automatically displayed with the appropriate control component based on its type.
 * 
 * Features:
 * - Automatic field discovery from meta fields store
 * - Universal control rendering via EasyMetaController
 * - Real-time meta value synchronization with WordPress
 * - Connection status indicators for each field
 * - Type-aware control selection (text, number, datetime, etc.)
 * - Optional help text from field descriptions
 * 
 * Integration:
 * - Used in sidebar plugin to show all available meta fields
 * - Connects to WordPress post meta via useEntityProp
 * - Fetches field definitions from STORE_KEY
 * - Displays connection status when fields are used by blocks
 * 
 * Usage:
 * ```javascript
 * // In sidebar plugin
 * <PanelBody title="Meta Fields">
 *     <EasyMetaFieldsList />
 * </PanelBody>
 * ```
 */
export default function EasyMetaFieldsList() {
    /* === WORDPRESS DATA === */
    
    // Get current post type for field filtering
    const postType = useSelect(
        (select) => select('core/editor').getCurrentPostType(),
        []
    );
    
    // Get all registered meta fields for this post type
    const metaFields = useSelect(
        (select) => select(STORE_KEY).getMetaFields(postType),
        [postType]
    );

    /* === META VALUE MANAGEMENT === */
    
    // WordPress entity prop for real-time meta synchronization
    const [meta, setMeta] = useEntityProp('postType', postType, 'meta');

    /* === STATE === */
    
    // Rendered meta field components (prevents re-renders when data unchanged)
    const [metaInputs, setMetaInputs] = useState(<></>);

    /* === COMPONENT CONFIGURATION === */

    /**
     * Generate props for EasyMetaController components
     * Maps meta field definitions to controller component props
     * 
     * @param {Object} field - Meta field definition from store
     * @returns {Object} Props object for EasyMetaController
     */
    const getComponentProps = (field) => ({
        // Core props
        metaKeyController: field.meta_key,           // Store lookup key
        label: field.label || field.meta_key,       // Display label with fallback
        type: field.type,                           // Field type for control selection
        
        // Value management
        value: meta[field.meta_key],                // Current meta value
        onChange: (newValue) => {                   // Update handler
            setMeta({ 
                ...meta, 
                [field.meta_key]: newValue 
            });
        },
        
        // Optional features
        ...(field.description && { 
            help: field.description                 // Help text from field description
        })
    });
    console.log(metaFields);
    /* === RENDER MANAGEMENT === */
    
    /**
     * Update rendered components when meta fields or values change
     * Uses useEffect to prevent unnecessary re-renders and maintain clean state
     */
    useEffect(() => {
        // Early return if no fields available
        if (!metaFields?.length) {
            setMetaInputs(<></>);
            return;
        }

        // Generate controller components for all fields
        const controllerComponents = metaFields.map(field => (
            <EasyMetaController 
                key={field.meta_key} 
                {...getComponentProps(field)} 
            />
        ));
        
        setMetaInputs(controllerComponents);
    }, [metaFields, meta]);

    /* === RENDER === */
    
    // Early return if no meta fields registered
    if (!metaFields?.length) {
        return (
            <div className="easy-meta-fields-list easy-meta-fields-list--empty">
                <p className="easy-meta-fields-list__empty-message">
                    {__('No meta fields registered for this post type.', 'easy-architect')}
                </p>
            </div>
        );
    }

    return (
        <div className="easy-meta-fields-list">
            {metaInputs}
        </div>
    );
}
