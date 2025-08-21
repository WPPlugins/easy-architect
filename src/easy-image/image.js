/**
 * WordPress dependencies
 */
import { isBlobURL } from '@wordpress/blob';
import {
    ExternalLink,
    ResizableBox,
    Spinner,
    TextareaControl,
    TextControl,
    ToolbarButton,
    ToolbarGroup,
    __experimentalToolsPanel as ToolsPanel,
    __experimentalToolsPanelItem as ToolsPanelItem,
    __experimentalUseCustomUnits as useCustomUnits,
    Placeholder,
    MenuItem,
} from '@wordpress/components';
import {
    useMergeRefs,
    useResizeObserver,
    useViewportMatch,
} from '@wordpress/compose';
import { useSelect, useDispatch } from '@wordpress/data';
import {
    BlockControls,
    InspectorControls,
    __experimentalImageURLInputUI as ImageURLInputUI,
    MediaReplaceFlow,
    store as blockEditorStore,
    __experimentalImageEditor as ImageEditor,
    __experimentalUseBorderProps as useBorderProps,
    __experimentalGetShadowClassesAndStyles as getShadowClassesAndStyles,
    BlockSettingsMenuControls,
} from '@wordpress/block-editor';
import { useCallback, useEffect, useMemo, useState } from '@wordpress/element';
import { __, _x, sprintf, isRTL } from '@wordpress/i18n';
import { getFilename } from '@wordpress/url';
import { crop, upload } from '@wordpress/icons';
import { store as noticesStore } from '@wordpress/notices';
import { store as coreStore } from '@wordpress/core-data';
import apiFetch from '@wordpress/api-fetch';

/**
 * Internal dependencies
 */
import { createUpgradedEmbedBlock } from './utils';
import { isExternalImage } from './edit';
import { useToolsPanelDropdownMenuProps } from './hooks';
import {
    MIN_SIZE,
    ALLOWED_MEDIA_TYPES,
    SIZED_LAYOUTS,
    DEFAULT_MEDIA_SIZE_SLUG,
} from './constants';
import { evalAspectRatio } from './utils';
import { DimensionsTool, ResolutionTool } from './components';

// Scale options for the image
const scaleOptions = [
    {
        value: 'cover',
        label: _x('Cover', 'Scale option for dimensions control', 'easy-architect'),
        help: __('Image covers the space evenly.', 'easy-architect'),
    },
    {
        value: 'contain',
        label: _x('Contain', 'Scale option for dimensions control', 'easy-architect'),
        help: __('Image is contained without distortion.', 'easy-architect'),
    },
];

// Wrapper for image links (prevents navigation)
const ImageWrapper = ({ href, children }) => {
    if (!href) return children;
    return (
        <a
            href={href}
            onClick={event => event.preventDefault()}
            aria-disabled
            style={{
                pointerEvents: 'none',
                cursor: 'default',
                display: 'inline',
            }}
        >
            {children}
        </a>
    );
};

export default function Image({
    temporaryURL,
    attributes,
    setAttributes,
    isSelected,
    onReplace,
    onSelectImage,
    onSelectURL,
    onUploadError,
    context,
    clientId,
    blockEditingMode,
    parentLayoutType,
    maxContentWidth,
    showPlaceholderMessage: lockControls,
    idConnection
}) {
    const {
        url = '',
        alt,
        align,
        id,
        href,
        rel,
        linkClass,
        linkDestination,
        title,
        width,
        height,
        aspectRatio,
        scale,
        linkTarget,
        sizeSlug,
        metadata,
    } = attributes;

    // State for image element and resizing
    const [imageElement, setImageElement] = useState();
    const [resizeDelta, setResizeDelta] = useState(null);
    const [pixelSize, setPixelSize] = useState({});
    const [offsetTop, setOffsetTop] = useState(0);

    // Observe image size changes
    const setResizeObserved = useResizeObserver(([entry]) => {
        if (!resizeDelta) {
            const [box] = entry.borderBoxSize;
            setPixelSize({ width: box.inlineSize, height: box.blockSize });
        }
        setOffsetTop(entry.target.offsetTop);
    });
    const effectResizeableBoxPlacement = useCallback(() => {
        setOffsetTop(imageElement?.offsetTop ?? 0);
    }, [imageElement]);
    const setRefs = useMergeRefs([setImageElement, setResizeObserved]);
    const { allowResize = true } = context;

    // Always fetch the latest image object from the REST API when id changes
    const [image, setImage] = useState(null);
    useEffect(() => {
        if (!idConnection.value) {
            setImage(null);
            return;
        }
        apiFetch({ path: `/wp/v2/media/${idConnection.value}` }).then(setImage);
    }, [idConnection.value]);

    // When image object changes, update block attributes accordingly
    useEffect(() => {
        if (image) {
            handleOnSelect(image);
        } else {
            if (!isExternalImage(id, url))
                onSelectImage(undefined);
        }
    }, [image]);

    // Normalize caption from media object for display
    const normalizeCaption = (input) => {
        if (!input) return '';
        if (typeof input === 'string') return input;
        let html = input.rendered || '';
        html = html.replace(/<br\s*\/?>/gi, '');
        html = html.replace(/<\/p>/gi, '\n');
        html = html.replace(/<p>/gi, '');
        return html.trim();
    };

    // Handle selecting an image from the media library or rest api
    const handleOnSelect = (input) => {
        let media;
        if (input && typeof input.caption === 'object') {
            media = {
                ...input,
                caption: normalizeCaption(input.caption),
                url: input.source_url || input.guid?.rendered || '',
                alt: input.alt_text || '',
            };
        } else {
            media = { ...input };
        }
        onSelectImage(media);
    };

    // Get editor settings and image size options
    const { imageEditing, imageSizes, maxWidth } = useSelect(
        (select) => {
            const { getSettings } = select(blockEditorStore);
            const settings = getSettings();
            return {
                imageEditing: settings.imageEditing,
                imageSizes: settings.imageSizes,
                maxWidth: settings.maxWidth,
            };
        },
        [clientId]
    );
    const { getSettings } = useSelect(blockEditorStore);

    const { toggleSelection } = useDispatch(blockEditorStore);
    const { createErrorNotice, createSuccessNotice } = useDispatch(noticesStore);
    const { editEntityRecord } = useDispatch(coreStore);

    const isLargeViewport = useViewportMatch('medium');
    const isWideAligned = ['wide', 'full'].includes(align);
    const [{ loadedNaturalWidth, loadedNaturalHeight }, setLoadedNaturalSize] = useState({});
    const [isEditingImage, setIsEditingImage] = useState(false);
    const [externalBlob, setExternalBlob] = useState();
    const [hasImageErrored, setHasImageErrored] = useState(false);
    const hasNonContentControls = blockEditingMode === 'default';
    const isContentOnlyMode = blockEditingMode === 'contentOnly';
    const isResizable =
        allowResize &&
        hasNonContentControls &&
        !isWideAligned &&
        isLargeViewport;
    const imageSizeOptions = imageSizes
        .filter(({ slug }) => image?.media_details?.sizes?.[slug]?.source_url)
        .map(({ name, slug }) => ({ value: slug, label: name }));

    // Handle fetching external images as blobs for upload
    useEffect(() => {
        if (
            !isExternalImage(id, url) ||
            !isSelected ||
            !getSettings().mediaUpload
        ) {
            setExternalBlob();
            return;
        }
        if (externalBlob) {
            return;
        }
        window
            .fetch(url.includes('?') ? url : url + '?')
            .then((response) => response.blob())
            .then((blob) => setExternalBlob(blob))
            .catch(() => {});
    }, [id, url, isSelected, externalBlob, getSettings]);

    // Get natural image dimensions
    const { naturalWidth, naturalHeight } = useMemo(() => {
        return {
            naturalWidth: imageElement?.naturalWidth || loadedNaturalWidth || undefined,
            naturalHeight: imageElement?.naturalHeight || loadedNaturalHeight || undefined,
        };
    }, [loadedNaturalWidth, loadedNaturalHeight, imageElement?.complete]);

    // Handle image load and error events
    function onImageError() {
        setHasImageErrored(true);
        const embedBlock = createUpgradedEmbedBlock({ attributes: { url } });
        if (undefined !== embedBlock) {
            onReplace(embedBlock);
        }
    }

    function onImageLoad(event) {
        setHasImageErrored(false);
        setLoadedNaturalSize({
            loadedNaturalWidth: event.target?.naturalWidth,
            loadedNaturalHeight: event.target?.naturalHeight,
        });
    }

    // Update image size when a new size is selected
    function updateImage(newSizeSlug) {
        const newUrl = image?.media_details?.sizes?.[newSizeSlug]?.source_url;
        if (!newUrl) {
            return null;
        }
        setAttributes({
            url: newUrl,
            sizeSlug: newSizeSlug,
        });
    }

    // Upload an external image to the media library
    function uploadExternal() {
        const { mediaUpload } = getSettings();
        if (!mediaUpload) {
            return;
        }
        mediaUpload({
            filesList: [externalBlob],
            onFileChange([img]) {
                onSelectImage(img);
                if (isBlobURL(img.url)) {
                    return;
                }
                setExternalBlob();
                createSuccessNotice(__('Image uploaded.', 'easy-architect'), {
                    type: 'snackbar',
                });
            },
            allowedTypes: ALLOWED_MEDIA_TYPES,
            onError(message) {
                createErrorNotice(message, { type: 'snackbar' });
            },
        });
    }

    // Reset editing state when block is deselected
    useEffect(() => {
        if (!isSelected) {
            setIsEditingImage(false);
        }
    }, [isSelected]);

    const canEditImage = id && naturalWidth && naturalHeight && imageEditing;
    const allowCrop =
        isSelected &&
        canEditImage &&
        !isEditingImage &&
        !isContentOnlyMode;

    const dimensionsUnitsOptions = useCustomUnits({
        availableUnits: ['px'],
    });

    const dropdownMenuProps = useToolsPanelDropdownMenuProps();

    // Controls for resizing and dimensions
    const dimensionsControl =
        isResizable &&
        (SIZED_LAYOUTS.includes(parentLayoutType) ? (
            <DimensionsTool
                value={{ aspectRatio }}
                onChange={({ aspectRatio: newAspectRatio }) => {
                    setAttributes({
                        aspectRatio: newAspectRatio,
                        scale: 'cover',
                    });
                }}
                defaultAspectRatio="auto"
                tools={['aspectRatio']}
            />
        ) : (
            <DimensionsTool
                value={{ width, height, scale, aspectRatio }}
                onChange={({
                    width: newWidth,
                    height: newHeight,
                    scale: newScale,
                    aspectRatio: newAspectRatio,
                }) => {
                    setAttributes({
                        width: !newWidth && newHeight ? 'auto' : newWidth,
                        height: newHeight,
                        scale: newScale,
                        aspectRatio: newAspectRatio,
                    });
                }}
                defaultScale="cover"
                defaultAspectRatio="auto"
                scaleOptions={scaleOptions}
                unitsOptions={dimensionsUnitsOptions}
            />
        ));

    // Reset all image settings
    const resetAll = () => {
        setAttributes({
            id: undefined,
            alt: undefined,
            width: undefined,
            height: undefined,
            scale: undefined,
            aspectRatio: undefined,
        });
        updateImage(DEFAULT_MEDIA_SIZE_SLUG);
    };

    const sizeControls = (
        <InspectorControls>
            <ToolsPanel
                label={__('Settings', 'easy-architect')}
                resetAll={resetAll}
                dropdownMenuProps={dropdownMenuProps}
            >
                {dimensionsControl}
            </ToolsPanel>
        </InspectorControls>
    );

    // Lock controls if in pattern/template context
    const hasParentPattern = !!context['pattern/overrides'];
    const arePatternOverridesEnabled = metadata?.bindings?.__default?.source === 'core/pattern-overrides';
    const lockHrefControls = hasParentPattern || arePatternOverridesEnabled;

    const showUrlInput =
        isSelected &&
        !isEditingImage &&
        !lockHrefControls;

    const showBlockControls = showUrlInput || allowCrop;

    // Media replace flow (add/replace image)
    const mediaReplaceFlow = isSelected &&
        !lockControls &&
        !isEditingImage && (
            <BlockControls group={isContentOnlyMode ? 'inline' : 'other'}>
                <MediaReplaceFlow
                    mediaId={id}
                    mediaURL={url}
                    allowedTypes={ALLOWED_MEDIA_TYPES}
                    accept="image/*"
                    onSelect={handleOnSelect}
                    onSelectURL={onSelectURL}
                    onError={onUploadError}
                    name={!url ? __('Add image', 'easy-architect') : __('Replace', 'easy-architect')}
                    onReset={() => onSelectImage(undefined)}
                />
            </BlockControls>
        );

    // Inspector and block controls for alt/title and resizing
    const controls = (
        <>
            {showBlockControls && (
                <BlockControls group="block">
                    {showUrlInput && (
                        <ImageURLInputUI
                            url={href || ''}
                            onChangeUrl={value => setAttributes({ href: value })}
                            linkDestination={linkDestination}
                            mediaUrl={(image && image.source_url) || url}
                            mediaLink={image && image.link}
                            linkTarget={linkTarget}
                            linkClass={linkClass}
                            rel={rel}
                        />
                    )}
                    {allowCrop && (
                        <ToolbarButton
                            onClick={() => setIsEditingImage(true)}
                            icon={crop}
                            label={__('Crop', 'easy-architect')}
                        />
                    )}
                </BlockControls>
            )}
            {isSelected && externalBlob && (
                <BlockControls>
                    <ToolbarGroup>
                        <ToolbarButton
                            onClick={uploadExternal}
                            icon={upload}
                            label={__('Upload to Media Library', 'easy-architect')}
                        />
                    </ToolbarGroup>
                </BlockControls>
            )}
            <InspectorControls>
                <ToolsPanel
                    label={__('Settings', 'easy-architect')}
                    resetAll={resetAll}
                    dropdownMenuProps={dropdownMenuProps}
                >
                    {isSelected && (
                        <ToolsPanelItem
                            label={__('Alternative text', 'easy-architect')}
                            isShownByDefault
                            hasValue={() => !!alt}
                            onDeselect={() =>
                                setAttributes({ alt: undefined })
                            }
                        >
                            <TextareaControl
                                label={__('Alternative text', 'easy-architect')}
                                value={alt || ''}
                                onChange={value => setAttributes({ alt: value })}
                                readOnly={lockControls}
                                help={
                                    lockControls
                                        ? __('This alt text is taken from the media library.', 'easy-architect')
                                        : <>
                                            <ExternalLink
                                                href={__(
                                                    'https://www.w3.org/WAI/tutorials/images/decision-tree/',
                                                    'easy-architect'
                                                )}
                                            >
                                                {__('Describe the purpose of the image.', 'easy-architect')}
                                            </ExternalLink>
                                            <br />
                                            {__('Leave empty if decorative.', 'easy-architect')}
                                        </>
                                }
                                __nextHasNoMarginBottom
                            />
                        </ToolsPanelItem>
                    )}
                    {dimensionsControl}
                    {!!imageSizeOptions.length && (
                        <ResolutionTool
                            value={sizeSlug}
                            defaultValue={DEFAULT_MEDIA_SIZE_SLUG}
                            onChange={updateImage}
                            options={imageSizeOptions}
                        />
                    )}
                </ToolsPanel>
            </InspectorControls>
            <InspectorControls group="advanced">
                <TextControl
                    __nextHasNoMarginBottom
                    __next40pxDefaultSize
                    label={__('Title attribute', 'easy-architect')}
                    value={title || ''}
                    onChange={value => setAttributes({ title: value })}
                    readOnly={lockControls}
                    help={
                        lockControls
                            ? __('This title text is taken from the media library.', 'easy-architect')
                            : <>
                                {__('Describe the role of this image on the page.', 'easy-architect')}
                                <ExternalLink href="https://www.w3.org/TR/html52/dom.html#the-title-attribute">
                                    {__(
                                        '(Note: many devices and browsers do not display this text.)',
                                        'easy-architect'
                                    )}
                                </ExternalLink>
                            </>
                    }
                />
            </InspectorControls>
        </>
    );

    // Fallback alt text if not set
    const filename = getFilename(url);
    let defaultedAlt;
    if (alt) {
        defaultedAlt = alt;
    } else if (filename) {
        defaultedAlt = sprintf(
            __('This image has an empty alt attribute; its file name is %s', 'easy-architect'),
            filename
        );
    } else {
        defaultedAlt = __('This image has an empty alt attribute', 'easy-architect');
    }

    const borderProps = useBorderProps(attributes);
    const shadowProps = getShadowClassesAndStyles(attributes);
    const isRounded = attributes.className?.includes('is-style-rounded');

    const { postType, postId, queryId } = context;
    const isDescendentOfQueryLoop = Number.isFinite(queryId);

    // Render image or placeholder
    let img =
        temporaryURL && hasImageErrored ? (
            <Placeholder
                className="wp-block-easy-architect-easy-image__placeholder"
                withIllustration
            >
                <Spinner />
            </Placeholder>
        ) : (
            <>
                <img
                    src={temporaryURL || url}
                    alt={defaultedAlt}
                    onError={onImageError}
                    onLoad={onImageLoad}
                    ref={setRefs}
                    className={borderProps.className}
                    width={naturalWidth}
                    height={naturalHeight}
                    style={{
                        aspectRatio,
                        ...(resizeDelta
                            ? {
                                width: pixelSize.width + resizeDelta.width,
                                height: pixelSize.height + resizeDelta.height,
                            }
                            : { width, height }),
                        objectFit: scale,
                        ...borderProps.style,
                        ...shadowProps.style,
                    }}
                />
                {temporaryURL && <Spinner />}
            </>
        );

    // If editing image, show the image editor
    if (canEditImage && isEditingImage) {
        img = (
            <ImageWrapper href={href}>
                <ImageEditor
                    id={id}
                    url={url}
                    {...pixelSize}
                    naturalHeight={naturalHeight}
                    naturalWidth={naturalWidth}
                    onSaveImage={imageAttributes =>
                        setAttributes(imageAttributes)
                    }
                    onFinishEditing={() => {
                        setIsEditingImage(false);
                    }}
                    borderProps={isRounded ? undefined : borderProps}
                />
            </ImageWrapper>
        );
    } else {
        img = <ImageWrapper href={href}>{img}</ImageWrapper>;
    }

    // Show resizable box if allowed
    let resizableBox;
    if (
        isResizable &&
        isSelected &&
        !isEditingImage &&
        !SIZED_LAYOUTS.includes(parentLayoutType)
    ) {
        const numericRatio = aspectRatio && evalAspectRatio(aspectRatio);
        const customRatio = pixelSize.width / pixelSize.height;
        const naturalRatio = naturalWidth / naturalHeight;
        const ratio = numericRatio || customRatio || naturalRatio || 1;
        const minWidth =
            naturalWidth < naturalHeight ? MIN_SIZE : MIN_SIZE * ratio;
        const minHeight =
            naturalHeight < naturalWidth ? MIN_SIZE : MIN_SIZE / ratio;

        const maxWidthBuffer = maxWidth * 2.5;
        const maxResizeWidth = maxContentWidth || maxWidthBuffer;

        let showRightHandle = false;
        let showLeftHandle = false;

        if (align === 'center') {
            showRightHandle = true;
            showLeftHandle = true;
        } else if (isRTL()) {
            if (align === 'left') {
                showRightHandle = true;
            } else {
                showLeftHandle = true;
            }
        } else {
            if (align === 'right') {
                showLeftHandle = true;
            } else {
                showRightHandle = true;
            }
        }

        resizableBox = (
            <ResizableBox
                ref={effectResizeableBoxPlacement}
                style={{
                    position: 'absolute',
                    inset: `${offsetTop}px 0 0 0`,
                }}
                size={pixelSize}
                minWidth={minWidth}
                maxWidth={maxResizeWidth}
                minHeight={minHeight}
                maxHeight={maxResizeWidth / ratio}
                lockAspectRatio={ratio}
                enable={{
                    top: false,
                    right: showRightHandle,
                    bottom: true,
                    left: showLeftHandle,
                }}
                onResizeStart={() => {
                    toggleSelection(false);
                }}
                onResize={(event, direction, elt, delta) => {
                    setResizeDelta(delta);
                }}
                onResizeStop={(event, direction, elt, delta) => {
                    toggleSelection(true);
                    setResizeDelta(null);
                    setPixelSize(current => ({
                        width: current.width + delta.width,
                        height: current.height + delta.height,
                    }));

                    if (
                        maxContentWidth &&
                        naturalWidth >= maxContentWidth &&
                        Math.abs(elt.offsetWidth - maxContentWidth) < 10
                    ) {
                        setAttributes({
                            width: undefined,
                            height: undefined,
                        });
                        return;
                    }

                    setAttributes({
                        width: `${elt.offsetWidth}px`,
                        height: 'auto',
                        aspectRatio:
                            ratio === naturalRatio
                                ? undefined
                                : String(ratio),
                    });
                }}
                resizeRatio={align === 'center' ? 2 : 1}
            />
        );
    }

    // If no image, show controls only
    if (!url && !temporaryURL) {
        return (
            <>
                {mediaReplaceFlow}
                {metadata?.bindings ? controls : sizeControls}
            </>
        );
    }

    // Featured image menu control
    const setPostFeatureImage = () => {
        editEntityRecord('postType', postType, postId, {
            featured_media: id,
        });
        createSuccessNotice(__('Post featured image updated.', 'easy-architect'), {
            type: 'snackbar',
        });
    };

    const featuredImageControl = (
        <BlockSettingsMenuControls>
            {({ selectedClientIds }) =>
                selectedClientIds.length === 1 &&
                !isDescendentOfQueryLoop &&
                postId &&
                id &&
                clientId === selectedClientIds[0] && (
                    <MenuItem onClick={setPostFeatureImage}>
                        {__('Set as featured image', 'easy-architect')}
                    </MenuItem>
                )
            }
        </BlockSettingsMenuControls>
    );

    return (
        <>
            {mediaReplaceFlow}
            {controls}
            {featuredImageControl}
            {img}
            {resizableBox}
        </>
    );
}
