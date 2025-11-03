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

const icon = {
    foreground: '#ff0000',
    src: (
        <svg viewBox="0 0 24 24">
            <path d="M21.8 8s-.195-1.377-.795-1.984c-.76-.797-1.613-.8-2.004-.847-2.799-.203-6.996-.203-6.996-.203h-.01s-4.197 0-6.996.203c-.391.047-1.243.05-2.004.847C2.395 6.623 2.2 8 2.2 8S2 9.62 2 11.24v1.517c0 1.618.2 3.237.2 3.237s.195 1.378.795 1.985c.76.797 1.76.77 2.205.854 1.6.153 6.8.2 6.8.2s4.203-.005 7.001-.208c.391-.047 1.244-.05 2.004-.847.6-.607.795-1.985.795-1.985s.2-1.618.2-3.237v-1.517C22 9.62 21.8 8 21.8 8zM9.935 14.595v-5.62l5.403 2.82-5.403 2.8z"/>
        </svg>
    ),
};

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
            icon={ <BlockIcon icon={ icon } showColors /> }
            label={ __( 'YouTube', 'easy-architect' ) }
            className="wp-block-embed"
            instructions={ __(
                'Paste a YouTube video URL to embed it with GDPR compliance.',
                'easy-architect'
            ) }
        >
            <form onSubmit={ onSubmit }>
                <InputControl
                    __next40pxDefaultSize
                    type="url"
                    value={ value }
                    className="wp-block-embed__placeholder-input"
                    label={ __( 'YouTube', 'easy-architect' ) }
                    hideLabelFromVision
                    placeholder={ __( 'Enter YouTube URL', 'easy-architect' ) }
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
};
