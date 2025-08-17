import { useBlockEditContext } from '@wordpress/block-editor';
import { useEffect, useCallback } from '@wordpress/element';
import { useDispatch, useSelect } from '@wordpress/data';
import { STORE_KEY } from '../store/meta-fields-store';

const DEBUG = false; // Set to true for development

/**
 * Creates a WordPress-compatible meta binding object.
 * @param {string} metaKey - The meta field key to bind to.
 * @param {Object|string} constraints - Value constraints (min/max/step for numbers).
 * @returns {Object} WordPress-compatible binding object.
 */
function createMetaBinding(metaKey, constraints = null) {
    const defaultConstraints = { min: 0, max: 100, step: 1 };
    return {
        source: "core/post-meta",
        args: {
            key: metaKey,
            ...(constraints && { constraints: constraints === 'default' ? defaultConstraints : constraints })
        }
    };
}

/**
 * useMetaConnection
 * 
 * Universal meta field connection hook for both core and custom blocks.
 * Handles:
 * - Connection state management
 * - Real-time value synchronization
 * - Store registration/cleanup
 * - Binding creation/removal
 * - WordPress compatibility
 * 
 * @param {string} attributeName - Block attribute to bind ('content', 'curvature', etc.).
 * @param {Function|null} setAttributes - Function to update block attributes.
 * @param {Object} context - The context object retrieved from props
 * @param {Object|string|null} constraints - Value constraints for the connection.
 */
export function useMetaConnection(
    attributeName, 
    setAttributes = null,
    context = {},
    constraints = null,
) {
    // --- Block Data ---
    // Retrieve the clientId
    const { clientId } = useBlockEditContext();
    // Get block attributes and context from block-editor store

    const block = useSelect(
        (select) => select('core/block-editor').getBlock(clientId),
        [clientId]
    );
    const attributes = block?.attributes || {};

    // --- Store Actions ---
    const { registerMetaConnection, unregisterMetaConnection } = useDispatch(STORE_KEY);

    // --- Binding Info ---
    const binding = attributes.metadata?.bindings?.[attributeName];
    const metaKey = binding?.args?.key;
    const bindingConstraints = binding?.args?.constraints;

    // --- Register/Unregister Connection in Store ---
    useEffect(() => {
        if (!binding) return;
        registerMetaConnection(clientId, metaKey, attributeName, bindingConstraints);
        return () => {
            unregisterMetaConnection(clientId, metaKey, attributeName);
        };
    }, [clientId, attributeName, metaKey, bindingConstraints, registerMetaConnection, unregisterMetaConnection, binding]);

    // --- Meta Value Selector ---
    // Watches the current value of the connected meta field.
    const metaValue = useSelect((select) => {
        if (!metaKey) return undefined;
        //const editorPostType = select('core/editor').getCurrentPostType();
        const mainPostId = select('core/editor').getCurrentPostId();
        const postType = context?.postType || null;
        const postId = context?.postId || null;

        // If we're in a Query Loop (context.postId is set and not the main post)
        if (postType && postId && postId !== mainPostId) {
            DEBUG && console.log('useMetaConnection Query', select('core').getEntityRecord('postType', postType, postId)?.meta?.[metaKey]);
            return select('core').getEntityRecord('postType', postType, postId)?.meta?.[metaKey];
        }
        // Main post editor: get live/edited meta
        const postMeta = select('core/editor').getEditedPostAttribute('meta') || {};
        DEBUG && console.log('main post editor', postMeta);
        return postMeta[metaKey];
    }, [metaKey, context?.postType, context?.postId]);
    DEBUG && console.log('useMetaConnection', { metaValue });

    // --- Meta Label Selector ---
    const metaLabel = useSelect((select) => {
        if (!metaKey) return undefined;
        // Adjust selector name/store as needed for your setup
        const metaField = select(STORE_KEY).getMetaFields(
            undefined, // no posttype needed
            undefined, // no filter for type
            metaKey    // meta_key is unique, filter only for that
        )[0];
        return metaField?.label || metaKey;
    }, [metaKey]);


    // --- Connection Change Handler ---
    // Called when users connect/disconnect meta fields.
    const handleMetaFieldChange = useCallback((newMetaKey) => {
        if (!setAttributes) {
            DEBUG && console.log('⚠️ No setAttributes function provided - skipping connection change');
            return;
        }

        if (newMetaKey) {
            // Create new binding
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
            // Remove binding
            const { [attributeName]: removed, ...remainingBindings } = attributes.metadata?.bindings || {};
            const hasRemainingBindings = Object.keys(remainingBindings).length > 0;
            if (hasRemainingBindings) {
                setAttributes({
                    metadata: {
                        ...attributes.metadata,
                        bindings: remainingBindings
                    }
                });
            } else {
                setAttributes({
                    ...attributes,
                    metadata: {}
                });
            }
        }
    }, [attributes, setAttributes, attributeName, constraints, metaKey, clientId]);

    // --- Return Connection Interface ---
    return {
        isConnected: !!metaKey,
        metaKey,
        constraints: bindingConstraints,
        onMetaFieldChange: handleMetaFieldChange,
        value: metaValue,
        label: metaLabel
    };
}