import { useBlockEditContext } from '@wordpress/block-editor';
import { useEffect, useCallback, useMemo } from '@wordpress/element';
import { useDispatch, useSelect } from '@wordpress/data';
import { STORE_KEY } from '../store/meta-fields-store';

/**
 * Creates a WordPress-compatible meta binding object
 * 
 * @param {string} metaKey - The meta field key to bind to
 * @param {Object|null} constraints - Value constraints (min/max/step for numbers)
 * @returns {Object} WordPress-compatible binding object
 */
function createMetaBinding(metaKey, constraints = null) {
    return {
        source: "core/post-meta",
        args: {
            key: metaKey,
            ...(constraints && { constraints })
        }
    };
}

/**
 * Apply constraints to a value based on meta field type and constraints
 * Handles number clamping, step rounding, and type conversion
 * 
 * @param {any} value - The value to constrain
 * @param {Object|null} constraints - Constraint configuration
 * @returns {any} Constrained value
 */
function applyConstraints(value, constraints) {
    if (!constraints || value === undefined) return value;
    
    // Soft mode by default: No constraint application
    if (constraints.mode !== 'clamp') {
        return value;
    }

    // Handle number constraints
    if (typeof constraints.min === 'number' || typeof constraints.max === 'number') {
        const numValue = parseFloat(value) || 0;
        const min = constraints.min ?? -Infinity;
        const max = constraints.max ?? Infinity;
        let clampedValue = Math.max(min, Math.min(max, numValue));
        
        // Handle step-based rounding and type conversion
        if (constraints.step) {
            if (constraints.step === 1) {
                // Step of 1: return integer
                clampedValue = parseInt(clampedValue);
            } else {
                // Other steps: round to nearest step
                clampedValue = Math.round(clampedValue / constraints.step) * constraints.step;
                // Keep precision for decimal steps
                clampedValue = parseFloat(clampedValue.toFixed(10)); // Avoid floating point errors
            }
        }
        
        return clampedValue;
    }
    
    return value;
}

/**
 * Sanitize value for WordPress meta field storage
 * WordPress register_meta doesn't accept null/undefined - converts to safe defaults
 * 
 * @param {any} value - Value to sanitize
 * @param {string} metaType - WordPress meta type ('string', 'number', 'integer', 'boolean')
 * @returns {any} Sanitized value safe for WordPress storage
 */
function sanitizeMetaValue(value, metaType) {
    // Handle null/undefined for all types
    if (value === null || value === undefined) {
        switch (metaType) {
            case 'number':
            case 'integer': 
                return 0;
            case 'string':
                return '';
            case 'boolean':
                return false;
            default:
                return '';
        }
    }
    
    // Type-specific sanitization
    switch (metaType) {
        case 'number':
            const numValue = parseFloat(value);
            return isNaN(numValue) ? 0 : numValue;
            
        case 'integer':
            const intValue = parseInt(value);
            return isNaN(intValue) ? 0 : intValue;
            
        case 'string':
            return String(value);
            
        case 'boolean':
            return Boolean(value);
            
        default:
            return String(value);
    }
}

/**
 * Universal meta field connection hook for both core and custom blocks
 * 
 * Provides a unified interface for connecting block attributes to post meta fields,
 * handling real-time synchronization, store management, and WordPress compatibility.
 * 
 * Features:
 * - Connection state management
 * - Real-time value synchronization  
 * - Store registration/cleanup
 * - Binding creation/removal
 * - Query Loop context support
 * - WordPress block editor compatibility
 * - Constraint-aware value handling
 * 
 * Usage Example:
 * ```javascript
 * const connection = useMetaConnection(
 *     'partialFill',                    // Block attribute name
 *     setAttributes,                    // Block's setAttributes function
 *     context,                          // Block context (postId, postType)
 *     { min: 0, max: 5, step: 0.1 },   // Value constraints
 *     'number'                          // Field type
 * );
 * 
 * // Use connection.value for display
 * // Use connection.onMetaFieldChange to connect/disconnect
 * // Use connection.updateMetaValue for direct updates
 * ```
 * 
 * @param {string} attributeName - Block attribute to bind ('content', 'repeat', etc.)
 * @param {Function|null} setAttributes - Function to update block attributes
 * @param {Object} context - Block context object (postId, postType, etc.)
 * @param {Object|null} constraints - Value constraints for the connection
 * @param {string} type - Field type from block configuration ('text', 'number', 'image', etc.)
 * 
 * @returns {Object} Connection interface with essential properties and functionality
 */
export function useMetaConnection(
    attributeName, 
    setAttributes = null,
    context = {},
    constraints = null,
    type = 'text'
) {
    /* === INITIALIZATION === */
    
    // Get current block data from the editor
    const { clientId } = useBlockEditContext();
    const block = useSelect(
        (select) => select('core/block-editor').getBlock(clientId),
        [clientId]
    );
    const attributes = block?.attributes || {};

    /* === WORDPRESS DATA LAYER === */
    
    // Store actions for connection management
    const { registerMetaConnection, unregisterMetaConnection } = useDispatch(STORE_KEY);
    
    // WordPress core actions for meta updates
    const { editPost } = useDispatch('core/editor');
    const { editEntityRecord } = useDispatch('core');

    /* === CONNECTION STATE === */
    
    // Extract binding information from block attributes
    const binding = attributes.metadata?.bindings?.[attributeName];
    const metaKey = binding?.args?.key;

    // Get static configuration data once during initialization
    const { metaValue, mainPostId, metaLabel, availableTypes } = useSelect((select) => {
        const mainPostId = select('core/editor').getCurrentPostId();
        
        // Fetch availableTypes once - they don't change during session
        const availableTypes = select(STORE_KEY).getAvailableTypes();
        
        let metaValue, metaLabel;
        
        if (!metaKey) {
            return { metaValue: undefined, mainPostId, metaLabel: undefined, availableTypes };
        }

        const { postType, postId } = context;

        // Query Loop context: get meta from specific post
        if (postType && postId && postId !== mainPostId) {
            metaValue = select('core').getEntityRecord('postType', postType, postId)?.meta?.[metaKey];
        } else {
            // Main post editor: get live/edited meta
            const postMeta = select('core/editor').getEditedPostAttribute('meta') || {};
            metaValue = postMeta[metaKey];
        }

        // Get human-readable meta field label from store
        const metaField = select(STORE_KEY).getMetaFields(
            undefined, // No post type filter
            undefined, // No type filter
            metaKey    // Filter by meta key (unique)
        )[0];
        metaLabel = metaField?.label || metaKey; // Return label or fallback to metaKey

        return { metaValue, mainPostId, metaLabel, availableTypes };
    }, [metaKey, context?.postType, context?.postId]);

    /* === COMPUTED VALUES === */
    
    // Calculate display value: meta value (if connected) or attribute value (fallback)
    const displayValue = useMemo(() => {
        if (!!metaKey && metaValue !== undefined) {
            // Connected: use meta value with constraints applied
            return applyConstraints(metaValue, constraints);
        } else {
            // Not connected: use attribute value with constraints applied
            const attributeValue = attributes[attributeName];
            return applyConstraints(attributeValue, constraints);
        }
    }, [metaKey, metaValue, attributes[attributeName], constraints, attributeName]);

    /* === STORE MANAGEMENT === */
    
    // Register/unregister connection in the store for UI management
    useEffect(() => {
        if (!binding) return;
        
        registerMetaConnection(clientId, metaKey, attributeName, constraints);
        
        return () => {
            unregisterMetaConnection(clientId, metaKey, attributeName);
        };
    }, [clientId, attributeName, metaKey, constraints, registerMetaConnection, unregisterMetaConnection, binding]);

    /* === ACTION HANDLERS === */
    
    // Handle connecting/disconnecting meta fields
    const handleMetaFieldChange = useCallback((newMetaKey) => {
        if (!setAttributes) return;

        if (newMetaKey) {
            // Create new meta binding
            const newBinding = createMetaBinding(newMetaKey, constraints);
            setAttributes({
                metadata: {
                    ...attributes.metadata,
                    bindings: {
                        ...attributes.metadata?.bindings,
                        [attributeName]: newBinding
                    }
                }
            });
        } else {
            // Remove meta binding
            const { [attributeName]: removed, ...remainingBindings } = attributes.metadata?.bindings || {};
            
            if (Object.keys(remainingBindings).length > 0) {
                setAttributes({
                    metadata: {
                        ...attributes.metadata,
                        bindings: remainingBindings
                    }
                });
            } else {
                // Clean up empty metadata
                setAttributes({
                    metadata: {}
                });
            }
        }
    }, [attributes, setAttributes, attributeName, constraints]);

    // Direct meta value updater (bypasses attribute layer)
    const updateMetaValue = useCallback((newValue) => {
        if (!metaKey) return; // Not connected - no-op
        
        // Use availableTypes from initialization, not fresh select
        const metaType = availableTypes[type]?.meta_type || 'string';
        const sanitizedValue = sanitizeMetaValue(newValue, metaType);
                
        const { postType, postId } = context;

        // Query Loop context: update specific post meta
        if (postType && postId && postId !== mainPostId) {
            editEntityRecord('postType', postType, postId, {
                meta: {
                    [metaKey]: sanitizedValue
                }
            });
        } else {
            // Main post editor: update current post meta
            editPost({
                meta: {
                    [metaKey]: sanitizedValue
                }
            });
        }
    }, [metaKey, type, availableTypes, context?.postType, context?.postId, mainPostId, editPost, editEntityRecord]);

    /* === RETURN INTERFACE === */
    
    // Return the connection interface with clean naming
    return {
        // Essential Properties
        type,                                      // Field type from block configuration
        metaKey,                                   // Meta field key (if connected)
        metaLabel,                                 // Human-readable label from store
        value: displayValue,                       // Smart value with constraints applied
        
        // Configuration
        constraints,                               // Value constraints from config
        context,                                   // Block context (postId, postType, etc.)
        
        // Raw Data (for advanced use cases)
        metaValue,                                // Raw meta value from database
        
        // State
        isConnected: !!metaKey,                   // Connection status
        
        // Actions
        onMetaFieldChange: handleMetaFieldChange,  // Connect/disconnect handler
        updateMetaValue,                          // Direct meta value updater
    };
}