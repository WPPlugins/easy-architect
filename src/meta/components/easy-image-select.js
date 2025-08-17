import { __ } from '@wordpress/i18n';
import {
    Button,
    __experimentalHStack as HStack,
} from '@wordpress/components';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { useSelect, useDispatch, dispatch } from '@wordpress/data';
import { useCallback } from '@wordpress/element';

/* Internal dependencies */
import EasyControlWrapper from './easy-control-wrapper';

export default function EasyImageSelect({
    label,
    value,
    onChange,
    disabled = false,
    help,
    metaField,
    onMetaFieldChange,
    metaKeyController,
    context
}) {
    // Get the current imageObj from the editor store
    const { imageObj } = useSelect((select) => ({
        imageObj: select('core').getMedia(value),
    }), [value]);

    // always set a new id to refresh bound easy images
    const handleOnSelect = ( media ) => {
        if ( value !== media.id ) {
            onChange( media.id );
        } else {
            onChange( 0 );
            queueMicrotask( () => {
                onChange( media.id );
            });
        }
    };

    // Memoize the render function to prevent recreation on each render
    const renderImageSelect = useCallback(({ disabled: inheritedDisabled }) => (
        <div className="easy-image-select">
            <MediaUploadCheck>
                <MediaUpload
                    onSelect={handleOnSelect}
                    allowedTypes={['image']}
                    modalClass="easy-image-select__media-modal"
                    render={({ open }) => (
                        <div className="easy-image-select__container">
                            <Button
                                __next40pxDefaultSize
                                className={
                                    !imageObj
                                        ? 'easy-image-select__toggle'
                                        : 'easy-image-select__preview'
                                }
                                onClick={open}
                                disabled={disabled || inheritedDisabled}
                            >
                                {!!imageObj && (
                                    <img
                                        className="easy-image-select__preview-image"
                                        src={imageObj?.sizes?.medium?.url || imageObj?.source_url}
                                        alt={imageObj?.alt || ''}
                                    />
                                )}
                                {!imageObj && (
                                    __('Set image', 'easy-architect')
                                )}
                            </Button>
                            
                            {!!imageObj && (
                                <HStack
                                    className={'easy-image-select__actions'}
                                >
                                    <Button
                                        __next40pxDefaultSize
                                        className="easy-image-select__action"
                                        onClick={() => { open(); }}
                                        disabled={disabled || inheritedDisabled}
                                    >
                                        {__('Replace', 'easy-architect')}
                                    </Button>
                                    <Button
                                        __next40pxDefaultSize
                                        className="easy-image-select__action"
                                        onClick={() => onChange(0)}
                                        disabled={disabled || inheritedDisabled}
                                    >
                                        {__('Remove', 'easy-architect')}
                                    </Button>
                                </HStack>
                            )}
                        </div>
                    )}
                />
            </MediaUploadCheck>
        </div>
    ), [imageObj, onChange, disabled]);

    return (
        <EasyControlWrapper
            label={label}
            help={help}
            metaField={metaField}
            onMetaFieldChange={onMetaFieldChange}
            metaFieldType="number" // Image ID is a number
            metaKeyController={metaKeyController}
            context={context}
        >
            {renderImageSelect}
        </EasyControlWrapper>
    );
}
