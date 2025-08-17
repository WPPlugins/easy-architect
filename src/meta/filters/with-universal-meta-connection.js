import { useMetaConnection } from '../hooks/use-meta-connection';
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useEffect } from '@wordpress/element';

/**
 * List of core blocks and their attributes that support meta field bindings.
 */
const BLOCK_BINDINGS_ALLOWED_BLOCKS = {
    'core/paragraph': ['content'],
    'core/heading': ['content']
};

/**
 * HOC: Adds meta field connection support to allowed core blocks.
 */
const withUniversalMetaConnection = createHigherOrderComponent((BlockEdit) => (props) => {
    const allowedAttributes = BLOCK_BINDINGS_ALLOWED_BLOCKS[props.name];
    if (!allowedAttributes) {
        return <BlockEdit {...props} />;
    }

    allowedAttributes.forEach(attributeName => {
        const connection = useMetaConnection(
            attributeName,
            props.setAttributes,
            props.context,
            null
        );

        useEffect(() => {
            if (!connection.isConnected || typeof connection.value === 'undefined') return;
            props.setAttributes({ [attributeName]: connection.value });
        }, [connection.value, props.setAttributes, attributeName]);
    });

    return <BlockEdit {...props} />;
}, 'withUniversalMetaConnection');

/**
 * Register the HOC for block editing.
 */
addFilter(
    'editor.BlockEdit',
    'easy-architect/universal-meta-connection',
    withUniversalMetaConnection
);

/**
 * Ensure allowed blocks declare context support for postId and postType.
 */
wp.hooks.addFilter(
    'blocks.registerBlockType',
    'easy-architect/force-context',
    ( settings, name ) => {
        if (name in BLOCK_BINDINGS_ALLOWED_BLOCKS) {
            settings.usesContext = [
                ...( settings.usesContext || [] ),
                'postId',
                'postType'
            ];
        }
        return settings;
    }
);

// Debugger HOC (optional, for development)
/*
const withContextDebugger = createHigherOrderComponent( ( BlockEdit ) => {
    return ( props ) => {
        if ( props.name in BLOCK_BINDINGS_ALLOWED_BLOCKS ) {
            const { postId, postType } = props.context || {};
            if ( ! postId || ! postType ) {
                console.warn(
                    `[Context Debugger] Block "${ props.name }" (${ props.clientId }) is missing Query Loop context.`,
                    { props, context: props.context }
                );
            } else {
                console.debug(
                    `[Context Debugger] Block "${ props.name }" has context:`,
                    { postId, postType }
                );
            }
        }
        return <BlockEdit { ...props } />;
    };
}, 'withContextDebugger' );

// Uncomment to enable context debugging
// wp.hooks.addFilter(
//     'editor.BlockEdit',
//     'easy-architect/context-debugger',
//     withContextDebugger
// ); */
