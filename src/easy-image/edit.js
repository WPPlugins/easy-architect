/* -------------------- External dependencies -------------------- */
import clsx from 'clsx';

/* -------------------- WordPress dependencies -------------------- */
import { isBlobURL } from '@wordpress/blob';
import { Placeholder } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import {
    BlockIcon,
    useBlockProps,
    MediaPlaceholder,
    store as blockEditorStore,
    __experimentalUseBorderProps as useBorderProps,
    __experimentalGetShadowClassesAndStyles as getShadowClassesAndStyles,
    useBlockEditingMode,
} from '@wordpress/block-editor';
import { useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { image as icon, plugins as pluginsIcon } from '@wordpress/icons';
import { store as noticesStore } from '@wordpress/notices';
import { useResizeObserver } from '@wordpress/compose';
import { useEntityProp } from '@wordpress/core-data';

/* -------------------- Internal dependencies -------------------- */
import { useUploadMediaFromBlobURL, useMaxWidthObserver } from './hooks';
import Image from './image';
import { Caption } from './components';
import { useMetaConnection } from '../meta/hooks';

/* -------------------- Module constants -------------------- */
import {
    LINK_DESTINATION_ATTACHMENT,
    LINK_DESTINATION_CUSTOM,
    LINK_DESTINATION_MEDIA,
    LINK_DESTINATION_NONE,
    ALLOWED_MEDIA_TYPES,
    DEFAULT_MEDIA_SIZE_SLUG,
} from './constants';

/**
 * Utility: pick relevant properties from a media object for block attributes.
 */
export const pickRelevantMediaFiles = ( image, size ) => {
    const imageProps = Object.fromEntries(
        Object.entries( image ?? {} ).filter( ( [ key ] ) =>
            [ 'alt', 'id', 'link', 'caption' ].includes( key )
        )
    );
    
    imageProps.url =
        image?.sizes?.[ size ]?.url ||
        image?.media_details?.sizes?.[ size ]?.source_url ||
        image.url;
    return imageProps;
};

/**
 * Utility: Is the url for the image hosted externally (no id, not a blob url)?
 */
export const isExternalImage = ( id, url ) => url && !id && !isBlobURL( url );

/**
 * Utility: Checks if WP generated the specified image size.
 */
function hasSize( image, size ) {
    return (
        'url' in ( image?.sizes?.[ size ] ?? {} ) ||
        'source_url' in ( image?.media_details?.sizes?.[ size ] ?? {} )
    );
}

/* -------------------- Main Edit Component -------------------- */
export default function Edit( {
    attributes,
    setAttributes,
    isSelected,
    className,
    insertBlocksAfter,
    onReplace,
    context,
    clientId,
    __unstableParentLayout: parentLayout,
} ) {
    const {
        url = '',
        caption,
        showCaption,
        id,
        width,
        height,
        sizeSlug,
        aspectRatio,
        scale,
        align,
    } = attributes;


    // --- Only meta id binding remains ---
    const [meta, setMeta] = useEntityProp('postType', context.postType, 'meta');
    const idConnection = useMetaConnection('id', setAttributes, context);

    // Sync block attribute 'id' from meta value (if connected)
    useEffect(() => {
        if (!idConnection.isConnected) return;
        if (idConnection.value > 0) setAttributes({ id: idConnection.value });
        else onSelectImage(undefined);
    }, [idConnection.value, idConnection.isConnected]);

    // Sync meta value from block attribute 'id' (if connected)
    // never set undefined on meta integer fields.
    // Won't be accepted and the old value pops back up on save.
    useEffect(() => {
        if (!idConnection.isConnected) return;
        if (!meta) return; // Prevents errors in template mode
        const value = id || 0;
        setMeta({ ...meta, [idConnection.metaKey]: value });
    }, [id]);

    
    // --- Standard image block logic (copied/adapted from core/image) ---
    const [temporaryURL, setTemporaryURL] = useState(attributes.blob);
    const [mediaCaption, setMediaCaption] = useState('');
    const containerRef = useRef();

    // Only observe max width for non-flex/grid layouts
    const layoutType = parentLayout?.type || parentLayout?.default?.type;
    const isMaxWidthContainerWidth =
        !layoutType || (layoutType !== 'flex' && layoutType !== 'grid');
    const [maxWidthObserver, maxContentWidth] = useMaxWidthObserver();
    const [placeholderResizeListener, { width: placeholderWidth }] =
        useResizeObserver();

    const isSmallContainer = placeholderWidth && placeholderWidth < 160;
    const { __unstableMarkNextChangeAsNotPersistent } = useDispatch(blockEditorStore);

    // Clear size attributes when aligning wide/full
    useEffect(() => {
        if (['wide', 'full'].includes(align)) {
            __unstableMarkNextChangeAsNotPersistent();
            setAttributes({
                width: undefined,
                height: undefined,
                aspectRatio: undefined,
                scale: undefined,
            });
        }
    }, [__unstableMarkNextChangeAsNotPersistent, align, setAttributes]);

    const { getSettings } = useSelect(blockEditorStore);
    const blockEditingMode = useBlockEditingMode();

    const { createErrorNotice } = useDispatch(noticesStore);

    // Handle upload errors
    function onUploadError(message) {
        createErrorNotice(message, { type: 'snackbar' });
        setAttributes({
            src: undefined,
            id: undefined,
            url: undefined,
            blob: undefined,
        });
    }

    /**
     * Handle selecting a single image or clearing the image.
     * If passed undefined, clears all image attributes.
     */
    function onSelectImage(media) {

        if (!media || !media.url) {
            setAttributes({
                url: undefined,
                alt: undefined,
                id: undefined,
                title: undefined,
                blob: undefined,
            });
            setTemporaryURL();
            return;
        }

        // Blob handling: keep temporary preview while uploading
        if (isBlobURL(media.url)) {
            setTemporaryURL(media.url);
            return;
        }

        const { imageDefaultSize } = getSettings();

        // Try to use the previous selected image size if available
        let newSize = DEFAULT_MEDIA_SIZE_SLUG;
        if (sizeSlug && hasSize(media, sizeSlug)) {
            newSize = sizeSlug;
        } else if (hasSize(media, imageDefaultSize)) {
            newSize = imageDefaultSize;
        }

        const { alt, id, link, caption: mediaCaptionRaw } = pickRelevantMediaFiles(media, newSize);

        // Normalize newlines in media caption for display
        const normalizedMediaCaption = typeof mediaCaptionRaw === 'string'
            ? mediaCaptionRaw.replace(/\n/g, '<br>')
            : '';

        setMediaCaption(normalizedMediaCaption);

        // Check if default link setting should be used.
        let linkDestination = attributes.linkDestination;
        if (!linkDestination) {
            switch (
                window?.wp?.media?.view?.settings?.defaultProps?.link ||
                LINK_DESTINATION_NONE
            ) {
                case 'file':
                case LINK_DESTINATION_MEDIA:
                    linkDestination = LINK_DESTINATION_MEDIA;
                    break;
                case 'post':
                case LINK_DESTINATION_ATTACHMENT:
                    linkDestination = LINK_DESTINATION_ATTACHMENT;
                    break;
                case LINK_DESTINATION_CUSTOM:
                    linkDestination = LINK_DESTINATION_CUSTOM;
                    break;
                case LINK_DESTINATION_NONE:
                    linkDestination = LINK_DESTINATION_NONE;
                    break;
            }
        }

        // Set href according to link destination
        let href;
        switch (linkDestination) {
            case LINK_DESTINATION_MEDIA:
                href = media.url;
                break;
            case LINK_DESTINATION_ATTACHMENT:
                href = media.link;
                break;
        }

        setAttributes({
            blob: undefined,
            url: media.url,
            alt,
            id,
            link,
            href,
            sizeSlug: newSize,
            linkDestination,
        });
        setTemporaryURL();
    }

    // Handle selecting a URL instead of a media item
    function onSelectURL(newURL) {
        if (newURL !== url) {
            setAttributes({
                blob: undefined,
                url: newURL,
                id: undefined,
                sizeSlug: getSettings().imageDefaultSize,
            });
            setTemporaryURL();
        }
    }

    // Upload media from blob URLs (for drag/drop or paste)
    useUploadMediaFromBlobURL({
        url: temporaryURL,
        allowedTypes: ALLOWED_MEDIA_TYPES,
        onChange: onSelectImage,
        onError: onUploadError,
    });

    // Editor image preview
    const isExternal = isExternalImage(id, url);
    const src = isExternal ? url : undefined;
    const mediaPreview = !!url && (
        <img
            alt={__('Edit image', 'easy-architect')}
            title={__('Edit image', 'easy-architect')}
            className="edit-image-preview"
            src={url}
        />
    );

    // Border & shadow props for styling
    const borderProps = useBorderProps(attributes);
    const shadowProps = getShadowClassesAndStyles(attributes);

    // Build classes for the figure element
    const classes = clsx(className, {
        'is-transient': !!temporaryURL,
        'is-resized': !!width || !!height,
        [`size-${sizeSlug}`]: sizeSlug,
        'has-custom-border':
            !!borderProps.className ||
            (borderProps.style && Object.keys(borderProps.style).length > 0),
    });

    const blockProps = useBlockProps({
        ref: containerRef,
        className: classes,
    });

    const idConnectionMessage = sprintf(__('Connected to %s', 'easy-architect'), idConnection.label);
    const showPlaceholderMessage =
        (!isSelected && idConnection.isConnected) ||
        (idConnection.isConnected && !context.postId);
    const lockCaption = !!context['pattern/overrides'];

    // Placeholder renderer for MediaPlaceholder
    const placeholder = (content) => (
        <Placeholder
            className={ clsx( 'block-editor-media-placeholder', {
                [ borderProps.className ]:
                    !! borderProps.className && ! isSelected,
            } ) }
            icon={
                ! isSmallContainer &&
                ( showPlaceholderMessage ? pluginsIcon : icon )
            }
            withIllustration={ isSmallContainer }
            label={ ! isSmallContainer && __( 'Easy Image', 'easy-architect' ) }
            instructions={
                ! showPlaceholderMessage &&
                ! isSmallContainer &&
                __(
                    'Drag and drop an image, upload, or choose from your library.',
                    'easy-architect'
                )
            }
            style={ {
                aspectRatio:
                    ! ( width && height ) && aspectRatio
                        ? aspectRatio
                        : undefined,
                width: height && aspectRatio ? '100%' : width,
                height: width && aspectRatio ? '100%' : height,
                objectFit: scale,
                ...borderProps.style,
                ...shadowProps.style,
            } }
        >
            { showPlaceholderMessage && !isSmallContainer && idConnectionMessage }
            { ! showPlaceholderMessage && !isSmallContainer && content }
            { placeholderResizeListener }
        </Placeholder>
    );

    // --- Render editor UI ---
    return (
        <>
            <figure {...blockProps}>
                <Image
                    temporaryURL={temporaryURL}
                    attributes={attributes}
                    setAttributes={setAttributes}
                    isSelected={isSelected}
                    onReplace={onReplace}
                    onSelectImage={onSelectImage}
                    onSelectURL={onSelectURL}
                    onUploadError={onUploadError}
                    context={context}
                    clientId={clientId}
                    blockEditingMode={blockEditingMode}
                    parentLayoutType={layoutType}
                    maxContentWidth={maxContentWidth}
                    showPlaceholderMessage={showPlaceholderMessage}
                />
                <MediaPlaceholder
                    icon={<BlockIcon icon={icon} />}
                    onSelect={onSelectImage}
                    onSelectURL={onSelectURL}
                    onError={onUploadError}
                    placeholder={placeholder}
                    accept="image/*"
                    allowedTypes={ALLOWED_MEDIA_TYPES}
                    handleUpload={(files) => files.length === 1}
                    value={{ id, src }}
                    mediaPreview={mediaPreview}
                    disableMediaButtons={temporaryURL || url}
                />
                <Caption
                    caption={caption || mediaCaption || ''}
                    showCaption={showCaption}
                    setAttributes={setAttributes}
                    insertBlocksAfter={insertBlocksAfter}
                    label={ __( 'Image caption text', 'easy-architect' ) }
                    showToolbarButton={ true }
                    readOnly={ lockCaption }
                />
            </figure>
            {
                // The listener cannot be placed as the first element as it will break the in-between inserter.
                // See https://github.com/WordPress/gutenberg/blob/71134165868298fc15e22896d0c28b41b3755ff7/packages/block-editor/src/components/block-list/use-in-between-inserter.js#L120
                isSelected && isMaxWidthContainerWidth && maxWidthObserver
            }
        </>
    );
}
