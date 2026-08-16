/**
 * WordPress dependencies
 */
import { __, _x } from '@wordpress/i18n';
import {
    Button,
    Placeholder,
    __experimentalHStack as HStack,
    __experimentalVStack as VStack,
    __experimentalInputControl as InputControl,
} from '@wordpress/components';
import { BlockIcon } from '@wordpress/block-editor';

/**
 * Generic icon for iframe embed
 */
const embedGenericIcon = {
    foreground: '#666',
    src: (
        <svg viewBox="0 0 24 24">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-8-2h2v-2h-2v2zm0-3h2V8h-2v6z"/>
        </svg>
    ),
};

/**
 * EmbedPlaceholder component for iframe embed
 */
export default function EmbedPlaceholder( {
    value,
    onChange,
    onSubmit,
    cannotEmbed,
    onTryAgain,
    onConvertToLink,
} ) {
    return (
        <Placeholder
            icon={ <BlockIcon icon={ embedGenericIcon } showColors /> }
            label={ __( 'iFrame Embed', 'easy-architect' ) }
            className="wp-block-embed"
            instructions={ __(
                'Paste a URL to embed it with GDPR compliance.',
                'easy-architect'
            ) }
        >
            <form onSubmit={ onSubmit }>
                <InputControl
                    __next40pxDefaultSize
                    type="url"
                    value={ value }
                    className="wp-block-embed__placeholder-input"
                    label={ __( 'iFrame Embed', 'easy-architect' ) }
                    hideLabelFromVision
                    placeholder={ __( 'Enter URL to embed', 'easy-architect' ) }
                    onChange={ onChange }
                />
                <Button __next40pxDefaultSize variant="primary" type="submit">
                    { _x( 'Embed', 'button label', 'easy-architect' ) }
                </Button>
            </form>
            { cannotEmbed && (
                <VStack spacing={ 3 } className="components-placeholder__error">
                    <div className="components-placeholder__instructions">
                        { __( 'Sorry, this content could not be embedded.', 'easy-architect' ) }
                    </div>
                    <HStack
                        expanded={ false }
                        spacing={ 3 }
                        justify="flex-start"
                    >
                        <Button
                            __next40pxDefaultSize
                            variant="secondary"
                            onClick={ onTryAgain }
                        >
                            { _x( 'Try again', 'button label', 'easy-architect' ) }
                        </Button>{ ' ' }
                        <Button
                            __next40pxDefaultSize
                            variant="secondary"
                            onClick={ onConvertToLink }
                        >
                            { _x( 'Convert to link', 'button label', 'easy-architect' ) }
                        </Button>
                    </HStack>
                </VStack>
            ) }
        </Placeholder>
    );
}
