import { __ } from '@wordpress/i18n';
import {
    Button,
    __experimentalHStack as HStack,
    __experimentalText as HelpText
} from '@wordpress/components';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';

/**
 * EasyImageControl - Pure image selection UI component
 * Shows label automatically when provided
 */
export default function EasyImageControl({ 
    value, 
    onChange,
    disabled = false,
    constraints = {},
    label,      // If provided, show it above input
    help,       // If provided, show help text below input
    helpError   // If true, style help text as error
}) {
    // Get the current imageObj from the editor store
    const { imageObj } = useSelect((select) => ({
        imageObj: select('core').getMedia(value),
    }), [value]);

    // Always set a new id to refresh bound easy images
    const handleOnSelect = (media) => {
        if (value !== media.id) {
            onChange(media.id);
        } else {
            onChange(0);
            queueMicrotask(() => {
                onChange(media.id);
            });
        }
    };

    const { allowedTypes } = constraints;

    return (
        <div className="easy-image-control easy-controller">
            {/* Auto-show label when provided */}
            {label && (
                <div className="easy-image-control__label">
                    <span className="easy-label">
                        {label}
                    </span>
                </div>
            )}
            
            <MediaUploadCheck>
                <MediaUpload
                    onSelect={handleOnSelect}
                    allowedTypes={['image']}
                    modalClass="easy-image-control__media-modal"
                    render={({ open }) => (
                        <div className="easy-image-control__container">
                            <Button
                                __next40pxDefaultSize
                                className={
                                    !imageObj
                                        ? 'easy-button-base easy-image-control__toggle'
                                        : 'easy-button-base easy-image-control__preview'
                                }
                                onClick={open}
                                disabled={disabled}
                            >
                                {!!imageObj && (
                                    <img
                                        className="easy-image-control__preview-image"
                                        src={imageObj?.sizes?.medium?.url || imageObj?.source_url}
                                        alt={imageObj?.alt || ''}
                                    />
                                )}
                                {!imageObj && (
                                    __('Set image', 'easy-architect')
                                )}
                            </Button>
                            
                            {!!imageObj && (
                                <HStack className={'easy-image-control__actions'}>
                                    <Button
                                        __next40pxDefaultSize
                                        className="easy-image-control__action"
                                        onClick={() => { open(); }}
                                        disabled={disabled}
                                    >
                                        {__('Replace', 'easy-architect')}
                                    </Button>
                                    <Button
                                        __next40pxDefaultSize
                                        className="easy-image-control__action"
                                        onClick={() => onChange(0)}
                                        disabled={disabled}
                                    >
                                        {__('Remove', 'easy-architect')}
                                    </Button>
                                </HStack>
                            )}
                        </div>
                    )}
                />
            </MediaUploadCheck>
            
            {/* Component handles its own help text with error styling */}
            {help && (
                <HelpText className={`easy-help-text ${helpError ? 'easy-help-text--error' : ''}`}>
                    {help}
                </HelpText>
            )}
        </div>
    );
}
