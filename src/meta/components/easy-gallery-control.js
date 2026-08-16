import { __ } from '@wordpress/i18n';
import {
    Button,
    __experimentalHStack as HStack,
    __experimentalText as HelpText
} from '@wordpress/components';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';

/**
 * EasyGalleryControl - Pure image selection UI component
 * Always supports multiple images by default
 */
export default function EasyGalleryControl({ 
    value, 
    onChange,
    disabled = false,
    label,
    help,
    helpError
}) {
    const [hoveredIndex, setHoveredIndex] = useState(null);
    
    // Normalize value to always be an array for consistent handling
    const imageIds = Array.isArray(value) ? value : (value ? [value] : []);
    const isGallery = imageIds.length > 1;
    
    // Get image objects from the editor store
    const { imageObjects } = useSelect((select) => {
        const { getEntityRecord } = select('core');
        return {
            imageObjects: imageIds.map(id => getEntityRecord('postType', 'attachment', id)).filter(Boolean)
        };
    }, [imageIds]);

    const handleOnSelect = (media) => {
        if (disabled) return; // Prevent action when disabled
        
        // Always handle as array - let the consuming component decide what to do
        const newIds = Array.isArray(media) ? media.map(m => m.id) : [media.id];
        onChange(newIds);
    };

    const handleRemove = () => {
        if (disabled) return; // Prevent action when disabled
        onChange([]);
    };

    return (
        <div className={`easy-image-control easy-controller ${disabled ? 'is-disabled' : ''}`}>
            {label && (
                <div className="easy-image-control__label">
                    <span className="easy-label">{label}</span>
                </div>
            )}
            
            <MediaUploadCheck>
                <MediaUpload
                    value={imageIds}
                    onSelect={handleOnSelect}
                    allowedTypes={['image']}
                    multiple={true} // Always allow multiple
                    modalClass="easy-image-control__media-modal"
                    render={({ open }) => (
                        <div className="easy-image-control__container">
                            {imageObjects.length === 0 ? (
                                // No images selected
                                <Button
                                    __next40pxDefaultSize
                                    className="easy-button-base easy-image-control__toggle"
                                    onClick={disabled ? undefined : open}
                                    disabled={disabled}
                                    style={{
                                        opacity: disabled ? 0.6 : 1,
                                        cursor: disabled ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    {__('Select image(s)', 'easy-architect')}
                                </Button>
                            ) : (
                                // Images selected
                                <div className="easy-image-control__preview-container">
                                    {isGallery ? (
                                        // Gallery preview: Show thumbnails in grid
                                        <div 
                                            className="easy-image-control__gallery-preview"
                                            style={{
                                                display: 'grid',
                                                gridTemplateColumns: `repeat(${Math.min(imageObjects.length, 5)}, 1fr)`,
                                                gap: '4px',
                                                aspectRatio: '16/9',
                                                position: 'relative',
                                                opacity: disabled ? 0.6 : 1,
                                                filter: disabled ? 'grayscale(50%)' : 'none',
                                                cursor: disabled ? 'not-allowed' : 'pointer'
                                            }}
                                        >
                                            {imageObjects.slice(0, 5).map((imageObj, index) => (
                                                <div
                                                    key={imageObj.id}
                                                    className="easy-image-control__thumbnail"
                                                    style={{
                                                        position: 'relative',
                                                        overflow: 'hidden',
                                                        borderRadius: '4px',
                                                        cursor: disabled ? 'not-allowed' : 'pointer',
                                                        transform: (!disabled && hoveredIndex === index) ? 'scale(1.05)' : 'scale(1)',
                                                        transition: 'transform 0.2s ease'
                                                    }}
                                                    onMouseEnter={() => !disabled && setHoveredIndex(index)}
                                                    onMouseLeave={() => !disabled && setHoveredIndex(null)}
                                                    onClick={disabled ? undefined : open}
                                                >
                                                    <img
                                                        src={imageObj?.media_details?.sizes?.thumbnail?.source_url || imageObj?.source_url}
                                                        alt={imageObj?.alt_text || ''}
                                                        style={{
                                                            width: '100%',
                                                            height: '100%',
                                                            objectFit: 'cover',
                                                            objectPosition: imageObj?.meta?.eaar_object_position || '50% 50%'
                                                        }}
                                                    />
                                                    {/* Show count on last thumbnail if more than 5 images */}
                                                    {index === 4 && imageObjects.length > 5 && (
                                                        <div
                                                            style={{
                                                                position: 'absolute',
                                                                top: '50%',
                                                                left: '50%',
                                                                transform: 'translate(-50%, -50%)',
                                                                background: 'rgba(0,0,0,0.7)',
                                                                color: 'white',
                                                                borderRadius: '50%',
                                                                width: '24px',
                                                                height: '24px',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontSize: '12px',
                                                                fontWeight: '600'
                                                            }}
                                                        >
                                                            +{imageObjects.length - 5}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        // Single image preview
                                        <Button
                                            __next40pxDefaultSize
                                            className="easy-button-base easy-image-control__preview"
                                            onClick={disabled ? undefined : open}
                                            disabled={disabled}
                                            style={{
                                                opacity: disabled ? 0.6 : 1,
                                                filter: disabled ? 'grayscale(50%)' : 'none',
                                                cursor: disabled ? 'not-allowed' : 'pointer'
                                            }}
                                        >
                                            <img
                                                className="easy-image-control__preview-image"
                                                src={imageObjects[0]?.media_details?.sizes?.medium?.source_url || imageObjects[0]?.source_url}
                                                alt={imageObjects[0]?.alt_text || ''}
                                                style={{
                                                    objectPosition: imageObjects[0]?.meta?.eaar_object_position || '50% 50%'
                                                }}
                                            />
                                        </Button>
                                    )}
                                </div>
                            )}
                            
                            {imageObjects.length > 0 && (
                                <HStack className="easy-image-control__actions">
                                    <Button
                                        __next40pxDefaultSize
                                        className="easy-image-control__action"
                                        onClick={disabled ? undefined : open}
                                        disabled={disabled}
                                        style={{
                                            opacity: disabled ? 0.6 : 1
                                        }}
                                    >
                                        {__('Replace', 'easy-architect')}
                                    </Button>
                                    <Button
                                        __next40pxDefaultSize
                                        className="easy-image-control__action"
                                        onClick={disabled ? undefined : handleRemove}
                                        disabled={disabled}
                                        style={{
                                            opacity: disabled ? 0.6 : 1
                                        }}
                                    >
                                        {__('Remove', 'easy-architect')}
                                    </Button>
                                </HStack>
                            )}
                        </div>
                    )}
                />
            </MediaUploadCheck>
            
            {help && (
                <HelpText className={`easy-help-text ${helpError ? 'easy-help-text--error' : ''}`}>
                    {help}
                </HelpText>
            )}
        </div>
    );
}
