import { useMetaConnection } from '../hooks/use-meta-connection';
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useEffect, useRef } from '@wordpress/element';
import { EasyConnectionToolbar } from '../components';

/**
 * Core WordPress blocks with default connection configurations
 * These blocks get automatic meta connection support
 */
const CORE_BLOCK_CONNECTIONS = {
    'core/paragraph': {
        content: { type: 'text' }
    },
    'core/heading': {
        content: { type: 'text' }
    },
};

/**
 * Bidirectional sync hook: Attribute value → Meta value
 * Handles cases where block attributes should update meta fields
 * Note: Meta → Attribute sync is handled automatically by WordPress Core
 * 
 * @param {Object} connection - Meta connection object from useMetaConnection
 * @param {*} attributeValue - Current block attribute value
 * @param {boolean} enabled - Whether sync is enabled
 */
function useAttributeToMetaSync(connection, attributeValue, enabled = true) {
    const prevAttributeValue = useRef(attributeValue);
    
    useEffect(() => {
        // Skip if disabled or not connected to a meta field
        if (!enabled || !connection.isConnected) return;
        
        const hasAttributeChanged = attributeValue !== prevAttributeValue.current;
        
        // Only update if attribute changed and differs from current meta value
        if (hasAttributeChanged && attributeValue !== connection.metaValue) {
            connection.updateMetaValue(attributeValue);
        }
        
        prevAttributeValue.current = attributeValue;
    }, [attributeValue, connection.isConnected, enabled, connection.updateMetaValue, connection.metaValue]);
}

/**
 * Higher-Order Component: Universal Meta Field Support
 * 
 * Features:
 * - Reads connection configuration from block.json
 * - Creates meta connections for all declared attributes
 * - Provides connection toolbar for field management
 * - Supports bidirectional sync when explicitly requested
 * - Works with both custom blocks and core WordPress blocks
 * 
 * Usage in block.json:
 * ```json
 * {
 *   "attributes": {
 *     "connections": {
 *       "type": "object",
 *       "default": {
 *         "partialFill": {
 *           "type": "number",
 *           "constraints": { "min": 0, "max": 5, "step": 0.1 }
 *         },
 *         "repeat": {
 *           "type": "number",
 *           "constraints": { "min": 0, "max": 100, "step": 1 },
 *           "sync": "bidirectional"
 *         }
 *       }
 *     }
 *   }
 * }
 * ```
 */
const withMetaSupport = createHigherOrderComponent((BlockEdit) => (props) => {
    // Extract connection configuration from block.json
    const connectionsConfig = props.attributes?.connections?.default || props.attributes?.connections;
    
    // Skip enhancement if no connections declared
    if (!connectionsConfig || typeof connectionsConfig !== 'object') {
        return <BlockEdit {...props} />;
    }

    // Create meta connections for all declared attributes
    const connections = {};
    
    Object.entries(connectionsConfig).forEach(([attributeName, config]) => {
        // Create meta connection with configuration from block.json
        const connection = useMetaConnection(
            attributeName,
            props.setAttributes,
            props.context,
            config.constraints,
            config.type
        );

        connections[attributeName] = connection;

        // Enable bidirectional sync if explicitly requested
        if (config.sync === 'bidirectional') {
            const attributeValue = props.attributes[attributeName];
            
            useAttributeToMetaSync(
                connection,
                attributeValue,
                true
            );
        }
        // Default mode: WordPress Core handles Meta → Attribute sync automatically
    });

    // Render enhanced block with connection toolbar
    return (
        <>
            <BlockEdit {...props} connections={connections} />
            {Object.keys(connections).length > 0 && (
                <EasyConnectionToolbar
                    connections={connections}
                    context={props.context}
                />
            )}
        </>
    );
}, 'withMetaSupport');

/**
 * Register meta support HOC for all blocks in the editor
 */
addFilter(
    'editor.BlockEdit',
    'easy-architect/meta-support',
    withMetaSupport
);

/**
 * Block registration filter: Add context support and inject core block connections
 * 
 * This filter:
 * 1. Adds postId/postType context to blocks with connection support
 * 2. Injects connection configurations for core WordPress blocks
 * 3. Ensures proper context is available for meta field operations
 */
addFilter(
    'blocks.registerBlockType',
    'easy-architect/enhance-blocks',
    (settings, name) => {
        let needsContext = false;
        
        // Check if block declares connections in block.json
        if (settings.attributes?.connections) {
            needsContext = true;
        }
        
        // Inject connection configuration for supported core blocks
        if (CORE_BLOCK_CONNECTIONS[name]) {
            // Ensure attributes object exists
            if (!settings.attributes) {
                settings.attributes = {};
            }
            
            // Add connections attribute with core block configuration
            settings.attributes.connections = {
                type: 'object',
                default: CORE_BLOCK_CONNECTIONS[name]
            };
            
            needsContext = true;
        }
        
        // Add required context for meta field operations
        if (needsContext) {
            settings.usesContext = [
                ...(settings.usesContext || []),
                'postId',
                'postType'
            ];
        }
        
        return settings;
    }
);
