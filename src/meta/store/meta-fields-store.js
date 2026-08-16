import { createReduxStore, register } from '@wordpress/data';

const DEBUG = false;

const STORE_KEY = 'easy-architect/meta-fields';

const DEFAULT_STATE = {
    metaFields: [],
    availableTypes: [],
    connections: {},
};

function reducer(state = DEFAULT_STATE, action) {
    DEBUG && console.log('📦 Store action:', action.type, action);
    
    let newState;
    
    switch (action.type) {
        case 'SET_META_FIELDS':
            newState = { ...state, metaFields: action.metaFields };
            break;
        case 'SET_AVAILABLE_TYPES':
            newState = { ...state, availableTypes: action.availableTypes };
            break;
        case 'REGISTER_META_CONNECTION':
            DEBUG && console.log('✅ Registering connection in store:', action);
            const { clientId, binding, attributeName, constraints } = action;
            const existingConnections = state.connections[binding] || [];
            
            // Create unique connection ID: clientId + attributeName
            const connectionId = `${clientId}::${attributeName}`;
            
            // Check if THIS SPECIFIC connection already exists
            const existingIndex = existingConnections.findIndex(conn => 
                conn.clientId === clientId && conn.attributeName === attributeName
            );
            
            if (existingIndex >= 0) {
                // Update existing connection (same block, same attribute)
                existingConnections[existingIndex] = { 
                    clientId, 
                    attributeName,
                    constraints: constraints || null // Handle undefined/null constraints
                };
                DEBUG && console.log('🔄 Updated existing connection:', connectionId);
            } else {
                // Add new connection (each attribute gets its own entry)
                existingConnections.push({ 
                    clientId, 
                    attributeName,
                    constraints: constraints || null // Handle undefined/null constraints
                });
                DEBUG && console.log('➕ Added new connection:', connectionId);
            }
            
            // Calculate merged constraints from ALL connections that HAVE constraints
            const connectionsWithConstraints = existingConnections.filter(conn => 
                conn.constraints && 
                // Only process number/unit constraints - they're the only ones that make sense to merge
                (conn.attributeType === 'number' || conn.attributeType === 'unit')
            );
            
            let mergedConstraints = null;
            if (connectionsWithConstraints.length > 0) {
                mergedConstraints = connectionsWithConstraints.reduce((merged, conn) => ({
                    min: Math.min(merged.min ?? Infinity, conn.constraints.min ?? Infinity),
                    max: Math.max(merged.max ?? -Infinity, conn.constraints.max ?? -Infinity),
                    step: Math.min(merged.step ?? 1, conn.constraints.step ?? 1),
                }), {});
            }
            
            DEBUG && console.log('📐 Merged constraints:', { 
                binding, 
                mergedConstraints, 
                totalConnections: existingConnections.length,
                constrainedConnections: connectionsWithConstraints.length,
                connections: existingConnections.map(c => `${c.clientId}::${c.attributeName}`)
            });
            
            newState = {
                ...state,
                connections: {
                    ...state.connections,
                    [binding]: existingConnections
                }
            };
            break;
        case 'UNREGISTER_META_CONNECTION': {
            DEBUG && console.log('❌ Unregistering connection in store:', action);
            const { clientId, binding, attributeName } = action; // Changed from connectionKey
            const existingConnections = state.connections[binding] || [];
            
            // Remove only the specific connection (clientId + attributeName)
            const filteredConnections = existingConnections.filter(conn => 
                !(conn.clientId === clientId && conn.attributeName === attributeName) // Changed from connectionKey
            );
            
            DEBUG && console.log(`🗑️ Removed ${clientId}::${attributeName}. Remaining: ${filteredConnections.length}`); // Changed from connectionKey
            
            newState = {
                ...state,
                connections: {
                    ...state.connections,
                    [binding]: filteredConnections,
                },
            };
            break;
        }
        default:
            newState = state;
    }
    
    DEBUG && console.log('🏪 Store state after action:', newState);
    return newState;
}

// Store actions
const actions = {
    setMetaFields(metaFields) {
        return {
            type: 'SET_META_FIELDS',
            metaFields,
        };
    },
    setAvailableTypes(availableTypes) {
        return {
            type: 'SET_AVAILABLE_TYPES',
            availableTypes,
        };
    },
    
    // Register a component's connection to a meta field
    registerMetaConnection(clientId, binding, attributeName, constraints) {
        return {
            type: 'REGISTER_META_CONNECTION',
            clientId,
            binding,
            attributeName,
            constraints,
        };
    },

    // Unregister when component unmounts or changes
    unregisterMetaConnection(clientId, binding, attributeName) {
        return {
            type: 'UNREGISTER_META_CONNECTION',
            clientId,
            binding,
            attributeName,
        };
    },
};

// Store selectors
const selectors = {
    /**
     * Get all meta fields, or filter by postType and/or metaFieldType if provided.
     * @param {Object} state
     * @param {string} [postType] Optional post type slug to filter by.
     * @param {string} [metaFieldType] Optional meta field type to filter by.
     * @param {string} [metaKey] Optional meta_key to filter by.
     * @returns {Array}
     */
    getMetaFields(state, postType, metaFieldType, metaKey) {
        let fields = state.metaFields;
        if (postType) {
            fields = fields.filter(field => field.post_type_slug === postType);
        }
        if (metaFieldType) {
            fields = fields.filter(field => field.type === metaFieldType);
        }
        if (metaKey) {
            fields = fields.filter(field => field.meta_key === metaKey);
        }
        return fields;
    },
    getAvailableTypes(state) {
        return state.availableTypes;
    },
    // Get which components are using a meta field
    getMetaFieldConnections(state, binding) {
        return state.connections[binding] || [];
    },

    // Get constraints for a meta field based on connected components
    getMetaFieldConstraints(state, binding) {
        const connections = state.connections[binding] || [];
        const connectionsWithConstraints = connections.filter(conn => conn.constraints);
        
        if (connectionsWithConstraints.length === 0) return null;

        // Use most permissive range + finest step from connections that have constraints
        return connectionsWithConstraints.reduce(
            (merged, connection) => ({
                min: Math.min(merged.min ?? Infinity, connection.constraints.min ?? Infinity),
                max: Math.max(merged.max ?? -Infinity, connection.constraints.max ?? -Infinity),
                step: Math.min(merged.step ?? 1, connection.constraints.step ?? 1),
            }),
            {}
        );
    },

    // Check if current selected block uses a meta field
    isMetaFieldUsedBySelectedBlock(state, binding, selectedClientId) {
        const connections = state.connections[binding] || [];
        return connections.some((conn) => conn.clientId === selectedClientId);
    }
    
};

const store = createReduxStore(STORE_KEY, {
    reducer,
    actions,
    selectors,
});

// Store registration
const isStoreRegistered = () => {
    try {
        return !!wp.data.select(STORE_KEY);
    } catch (e) {
        return false;
    }
};

DEBUG && console.log('Loading store module:', STORE_KEY);
if (!isStoreRegistered()) {
    register(store);
}

export { STORE_KEY };