import { createHigherOrderComponent } from '@wordpress/compose';
import { addFilter } from '@wordpress/hooks';
import EasyMetaToolbarDropdown from '../components/easy-meta-toolbar-dropdown';

const DEBUG = false;

// List of core blocks that support meta field connections via toolbar
const BLOCKS_WITH_META_CONTROLS = {
    'core/paragraph': { attribute: 'content', metaType: 'text' },
    'core/heading': { attribute: 'content', metaType: 'text' }, 
    'easy-architect/easy-date-time': { attribute: 'datetime', metaType: 'datetime' },
    'easy-architect/easy-number': { attribute: 'number', metaType: 'number' },
    'easy-architect/easy-icon': { attribute: 'partialFill', metaType: 'number' },
    'easy-architect/easy-image': { attribute: 'id', metaType: 'image'}
};

/**
 * HOC: Adds a meta field connection dropdown to the block toolbar for supported blocks.
 * - Only applies to blocks listed in BLOCKS_WITH_META_CONTROLS.
 * - Handles connecting/disconnecting block attributes to post meta fields.
 */
const withMetaBlockControls = createHigherOrderComponent((BlockEdit) => {
    return (props) => {
        // Check if this block is supported for meta controls
        const blockConfig = BLOCKS_WITH_META_CONTROLS[props.name];
        
        if (!blockConfig) {
            // Not a supported block, render as normal
            return <BlockEdit {...props} />;
        }

        // Get the current meta field connection for this block attribute (if any)
        const currentConnection = props.attributes.metadata?.bindings?.[blockConfig.attribute]?.args?.key;
        DEBUG && console.log('🔗 current Connection:', { clientId: props.clientId, name: props.name, currentConnection });

        /**
         * Handles connecting or disconnecting a block attribute to a meta field.
         * @param {string|null} newMetaKey - The meta key to connect, or null to disconnect.
         */
        const handleMetaFieldChange = (newMetaKey) => {
            DEBUG && console.log('🔗 Meta field connection change:', { newMetaKey, blockConfig, clientId: props.clientId });
            
            if (newMetaKey) {
                // Connect: Add/update the binding for this attribute
                props.setAttributes({
                    metadata: {
                        ...props.attributes.metadata,
                        bindings: {
                            ...props.attributes.metadata?.bindings,
                            [blockConfig.attribute]: {
                                source: "core/post-meta",
                                args: { key: newMetaKey }
                            }
                        }
                    }
                });
            } else {
                // Disconnect: Remove the binding for this attribute
                const { [blockConfig.attribute]: removed, ...remainingBindings } = props.attributes.metadata?.bindings || {};
                
                if (Object.keys(remainingBindings).length > 0) {
                    // Other bindings remain, update metadata
                    props.setAttributes({
                        metadata: {
                            ...props.attributes.metadata,
                            bindings: remainingBindings
                        }
                    });
                } else {
                    // No bindings left, clear metadata
                    props.setAttributes({
                        metadata: {}
                    });
                }
            }
        };

        // Render the original block edit UI, plus the meta field dropdown in the toolbar
        return (
            <>
                <BlockEdit {...props} />
                <EasyMetaToolbarDropdown
                    metaField={currentConnection}
                    onMetaFieldChange={handleMetaFieldChange}
                    metaFieldType={blockConfig.metaType}
                    context={props.context}
                />
            </>
        );
    };
}, 'withMetaBlockControls');

// Register the HOC as a filter for all block edits
addFilter(
    'editor.BlockEdit',
    'easy-architect/with-meta-block-controls',
    withMetaBlockControls
);
