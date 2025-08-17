/* --- WordPress Core Imports --- */
import { __ } from '@wordpress/i18n';
import { useRef, useEffect, useState } from '@wordpress/element';
import { useBlockProps, InspectorControls, BlockControls, PanelColorSettings } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';

/* --- WordPress Components --- */
import {
    PanelBody,
    SelectControl,
    Button,
    Flex,
    FlexItem,
    TextControl,
    ToolbarGroup,
    ToolbarButton,
    ToggleControl,
    __experimentalText as HelpText
} from '@wordpress/components';

/* --- WordPress Icons --- */
import { 
    justifyLeft, 
    justifyCenter, 
    justifyRight
} from '@wordpress/icons';

/* --- Internal Dependencies --- */
import { ICONS } from './icons';
import { PathHelper } from './path-helper';
import { 
    UNITS_ICON_SIZE, 
    UNITS_ICON_SIZE_RANGE_CONTROL, 
    UNITS_ICON_GAP, 
    UNITS_ICON_GAP_RANGE_CONTROL,
    UNITS_STROKE_WIDTH,
    UNITS_STROKE_WIDTH_RANGE_CONTROL,
    META_FIELD_CONSTRAINTS
} from './constants';
import { EasyNumberControl, EasyUnitControl } from '../meta/components';
import { useMetaConnection } from '../meta/hooks';

// --- Module-level cache for measured path data ---
const sharedPathData = {};

/**
 * Edit component for the EasyIcon block
 * - Customizable icon grid with rating/partial fill support
 * - Meta field integration
 * - Full styling controls
 */
export default function Edit({ attributes, setAttributes, clientId, context }) {
    /* --- Theme Colors --- */
    const { colors } = useSelect((select) => {
        const settings = select('core/block-editor').getSettings();
        return { colors: settings?.colors || [] };
    }, []);

    /* --- Attribute Destructuring --- */
    const {
        icon = 'star',
        curvature,
        repeat,
        partialFill,
        justifyContent = 'flex-start',
        fillColor,
        partialColor,
        strokeColor,
        iconSize = '40px',
        iconGap = '4px',
        strokeWidth = '1px',
        processedPath,
        viewBox,
        enableRating,
        displayAsText,
        displayFormat
    } = attributes;

    /* --- State & Refs --- */
    const pathRef = useRef(null); // For SVG path measurement
    const [calcPath, setCalcPath] = useState(''); // Temporary path for measurement
    const [rating, setRating] = useState(0); // Current rating value
    const [ratingCount, setRatingCount] = useState(0); // Number of ratings

    // --- Unique key for icon/curvature combo ---
    const pathCacheKey = `${icon}::${curvature}`;

    /* --- SVG Unique IDs --- */
    const iconPathId = `iconPath-${clientId}`;
    const clipPathId = `clipPath-${clientId}`;
    const baseFillId = `baseFill-${clientId}`;

    /* --- Meta Connections --- */
    const repeatConnection = useMetaConnection(
        'repeat', setAttributes, context, META_FIELD_CONSTRAINTS.repeat
    );
    const partialFillConnection = useMetaConnection(
        'partialFill', setAttributes, context, META_FIELD_CONSTRAINTS.partialFill
    );

    /* --- Derived Values --- */
    // Clamp repeat and partialFill to safe values
    let displayRepeat = repeatConnection.isConnected && repeatConnection.value !== undefined
        ? Math.max(0, Math.min(250, Math.round(parseFloat(repeatConnection.value) || 0)))
        : repeat;
    let displayPartialFill = partialFillConnection.isConnected && partialFillConnection.value !== undefined
        ? Math.max(0, parseFloat(partialFillConnection.value))
        : partialFill;

    if (enableRating) {
        displayPartialFill = rating;
    }
    
    
    /* --- Helper Functions --- */

    // Get theme color by palette position with fallback
    const getThemeColorByPosition = (position, fallback) =>
        colors[position]?.color || fallback;

    // Calculate fill state for each icon (full, partial, empty)
    const getIconFillState = (index) => {
        const iconFill = displayPartialFill - index;
        if (iconFill >= 1) return { type: 'full', percentage: 100 };
        if (iconFill <= 0) return { type: 'empty', percentage: 0 };
        return { type: 'partial', percentage: iconFill * 100 };
    };

    // Handle enabling/disabling rating feature
    const handleEnableRating = async (checked) => {
        if (checked && !attributes.instanceId) {
            // Only fetch a new instanceId if not already set
            const data = await wp.apiFetch({ url: '/wp-json/eaar/v1/next-instance-id' });
            if (data.success && data.next_instance_id) {
                setAttributes({ enableRating: true, instanceId: data.next_instance_id });
            }
        } else {
            setAttributes({ enableRating: checked });
        }
    };

    // Handle reset: get a new instanceId, reset rating/count
    const resetRating = async () => {
        const params = attributes.instanceId ? `?instanceId=${attributes.instanceId}` : '';
        const data = await wp.apiFetch({ url: `/wp-json/eaar/v1/next-instance-id${params}` });
        if (data.success && data.next_instance_id) {
            setAttributes({ instanceId: data.next_instance_id });
            setRating(0);
            setRatingCount(0);
        }
    };

    /* --- Color Calculations --- */
    const currentStrokeColor = strokeColor || getThemeColorByPosition(1, '#333333');
    const currentFillColor = fillColor || getThemeColorByPosition(0, '#ffffff');
    const currentPartialColor = partialColor || getThemeColorByPosition(2, '#f0b90b');

    /* --- Justify Options for Toolbar --- */
    const justifyOptions = [
        { value: 'flex-start', icon: justifyLeft, label: __('Justify items left', 'easy-architect') },
        { value: 'center', icon: justifyCenter, label: __('Justify items center', 'easy-architect') },
        { value: 'flex-end', icon: justifyRight, label: __('Justify items right', 'easy-architect') },
    ];

    /* --- Effects --- */

    // Set default theme colors on mount if not set
    useEffect(() => {
        if (colors.length > 0 && !strokeColor && !fillColor && !partialColor) {
            setAttributes({
                strokeColor: getThemeColorByPosition(1, '#333333'),
                fillColor: getThemeColorByPosition(0, '#ffffff'),
                partialColor: getThemeColorByPosition(2, '#f0b90b')
            });
        }
    }, [colors.length, strokeColor, fillColor, partialColor]);

    // --- Process SVG path only if not cached ---
    useEffect(() => {
        if (!sharedPathData[pathCacheKey]) {
            const iconHelper = new PathHelper(ICONS[icon].path);
            const path = iconHelper.smoothCorners(curvature);
            setCalcPath(path);
        } else {
            // Use cached path
            setAttributes({
                processedPath: sharedPathData[pathCacheKey].processedPath,
                viewBox: sharedPathData[pathCacheKey].viewBox
            });
        }
    }, [icon, curvature]);

    // --- Measure and cache processedPath and viewBox ---
    useEffect(() => {
        if (calcPath && pathRef.current) {
            const bbox = pathRef.current.getBBox();
            if (bbox.width > 0 && bbox.height > 0) {
                // Cache the result for this icon/curvature combo
                sharedPathData[pathCacheKey] = {
                    processedPath: calcPath,
                    viewBox: `${bbox.x} ${bbox.y} ${bbox.width} ${bbox.height}`
                };
                setAttributes({
                    processedPath: calcPath,
                    viewBox: `${bbox.x} ${bbox.y} ${bbox.width} ${bbox.height}`
                });
            }
        }
    }, [calcPath]);

    // Fetch rating/count from REST API when enabled
    useEffect(() => {
        if (attributes.enableRating && context?.postId && attributes.instanceId) {
            wp.apiFetch({ 
                url: `/wp-json/eaar/v1/get-rating?post_id=${context.postId}&instance_id=${attributes.instanceId}` 
            })
            .then(data => {
                if (data.success) {
                    setRating(data.rating);
                    setRatingCount(data.count);
                }
            })
            .catch(() => {
                setRating(0);
                setRatingCount(0);
            });
        }
    }, [attributes.enableRating, context?.postId, attributes.instanceId]);

    /* --- Block Props --- */
    const blockProps = useBlockProps();

    /* --- Render --- */
    return (
        <>
            {/* --- Block Toolbar Controls --- */}
            <BlockControls group="block">
                <ToolbarGroup>
                    {justifyOptions.map((option) => (
                        <ToolbarButton
                            key={option.value}
                            icon={option.icon}
                            label={option.label}
                            isPressed={justifyContent === option.value}
                            onClick={() => setAttributes({ justifyContent: option.value })}
                        />
                    ))}
                </ToolbarGroup>
            </BlockControls>

            {/* --- Inspector Controls: Settings & Rating --- */}
            <InspectorControls>
                <PanelBody title={__('Settings', 'easy-architect')} initialOpen={true}>
                    {/* Icon Selection */}
                    <SelectControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Icon', 'easy-architect')}
                        value={icon}
                        options={Object.entries(ICONS).map(([key, data]) => ({
                            label: data.label,
                            value: key,
                        }))}
                        onChange={(value) => setAttributes({ 
                            icon: value,
                            curvature: ICONS[value].defaultCurvature || 0
                        })}
                    />
                    {/* Path Curvature */}
                    <EasyNumberControl
                        label={__('Curvature', 'easy-architect')}
                        value={curvature || 0}
                        onChange={(value) => setAttributes({ curvature: parseFloat(value) || 0 })}
                        constraints={META_FIELD_CONSTRAINTS.curvature}
                        help={__('Left: round outer corners, Right: round inner corners', 'easy-architect')}
                    />
                    {/* Repeat Count */}
                    <EasyNumberControl
                        label={__('Repeat', 'easy-architect')}
                        value={displayRepeat || 0}
                        onChange={(value) => setAttributes({ repeat: parseInt(value) || 0 })}
                        metaField={repeatConnection.metaKey}
                        onMetaFieldChange={repeatConnection.onMetaFieldChange}
                        constraints={repeatConnection.constraints || META_FIELD_CONSTRAINTS.repeat}
                        context={context}
                    />
                    {/* Partial Fill */}
                    <EasyNumberControl
                        label={__('Partial Fill', 'easy-architect')}
                        value={displayPartialFill || 0}
                        onChange={(value) => setAttributes({ partialFill: parseFloat(value) || 0 })}
                        metaField={partialFillConnection.metaKey}
                        onMetaFieldChange={partialFillConnection.onMetaFieldChange}
                        constraints={partialFillConnection.constraints || META_FIELD_CONSTRAINTS.partialFill}
                        context={context}
                    />
                </PanelBody>
                <PanelBody title={__('Display', 'easy-architect')} initialOpen={true}>
                    <ToggleControl
                        __nextHasNoMarginBottom
                        label={__('Display as text', 'easy-architect')}
                        checked={displayAsText}
                        onChange={() => setAttributes({displayAsText: !displayAsText})}
                    />
                    {displayAsText && (
                        <TextControl
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                            label={__('Display format', 'easy-architect')}
                            value={displayFormat}
                            onChange={(newText) => setAttributes({ displayFormat: newText })}
                            help={__(
                                'Use sprintf format, e.g. "Value: %1$.1f of %2$d". %1$f = partial fill, %2$d = repeat.',
                                'easy-architect'
                            )}
                            placeholder="%1$.1f / %2$d"
                        />
                    )}
                </PanelBody>
                <PanelBody title={__('Interactive Rating', 'easy-architect')} initialOpen={true}>
                    <ToggleControl
                        __nextHasNoMarginBottom
                        label={__('Enable Rating', 'easy-architect')}
                        checked={enableRating}
                        onChange={handleEnableRating}
                    />
                    {enableRating && (
                        <div style={{ marginTop: '1em' }}>
                            {/* Show rating and count */}
                            <HelpText style={{ display: 'block', marginBottom: '0.5em' }}>
                                {__('Count:', 'easy-architect')} {ratingCount} | {__('Rating:', 'easy-architect')} {Number(rating).toFixed(1)}
                            </HelpText>
                            {/* Reset Rating Button */}
                            <Button
                                variant="secondary"
                                isDestructive
                                isBlock
                                style={{ marginTop: '0.5em' }}
                                onClick={resetRating}
                            >
                                {__('Reset Rating', 'easy-architect')}
                            </Button>
                        </div>
                    )}
                </PanelBody>
            </InspectorControls>

            {/* --- Inspector Controls: Styles --- */}
            <InspectorControls group="styles">
                <PanelColorSettings
                    title={__('Colors', 'easy-architect')}
                    initialOpen={true}
                    priority={1}
                    colorSettings={[
                        {
                            value: currentFillColor,
                            onChange: (color) => setAttributes({ fillColor: color }),
                            label: __('Base Fill Color', 'easy-architect'),
                            colors: colors,
                            enableAlpha: true,
                            clearable: false
                        },
                        {
                            value: currentPartialColor,
                            onChange: (color) => setAttributes({ partialColor: color }),
                            label: __('Partial Fill Color', 'easy-architect'),
                            colors: colors,
                            enableAlpha: true,
                            clearable: false
                        },
                        {
                            value: currentStrokeColor,
                            onChange: (color) => setAttributes({ strokeColor: color }),
                            label: __('Stroke Color', 'easy-architect'),
                            colors: colors,
                            enableAlpha: true,
                            clearable: false
                        },
                    ]}
                />
                <PanelBody title={__('Appearance', 'easy-architect')} initialOpen={true}>
                    {/* Icon Size */}
                    <EasyUnitControl
                        label={__('Icon Size', 'easy-architect')}
                        value={iconSize}
                        units={UNITS_ICON_SIZE}
                        onChange={(value) => setAttributes({ iconSize: value })}
                        onUnitChange={(unit) => {
                            const defaultValue = UNITS_ICON_SIZE.find(u => u.value === unit)?.default || 40;
                            setAttributes({ iconSize: defaultValue + unit });
                        }}
                        rangeControlConfig={UNITS_ICON_SIZE_RANGE_CONTROL}
                        min={0}
                    />
                    {/* Icon Gap */}
                    <EasyUnitControl
                        label={__('Icon Gap', 'easy-architect')}
                        value={iconGap}
                        units={UNITS_ICON_GAP}
                        onChange={(value) => setAttributes({ iconGap: value })}
                        onUnitChange={(unit) => {
                            const defaultValue = UNITS_ICON_GAP.find(u => u.value === unit)?.default || 4;
                            setAttributes({ iconGap: defaultValue + unit });
                        }}
                        rangeControlConfig={UNITS_ICON_GAP_RANGE_CONTROL}
                        min={0}
                    />
                    {/* Stroke Width */}
                    <EasyUnitControl
                        label={__('Stroke Width', 'easy-architect')}
                        value={strokeWidth}
                        units={UNITS_STROKE_WIDTH}
                        onChange={(value) => setAttributes({ strokeWidth: value })}
                        onUnitChange={(unit) => {
                            setAttributes({ strokeWidth: '1px' });
                        }}
                        rangeControlConfig={UNITS_STROKE_WIDTH_RANGE_CONTROL}
                        min={0}
                    />
                </PanelBody>
            </InspectorControls>
            
            {/* --- Block Output: Icon Grid --- */}
            <div {...blockProps}>
                {/* SVG Definitions for gradients and paths */}
                <svg style={{ position: 'absolute', height: 0, width: 0 }}>
                    <defs>
                        {calcPath && (
                            <path d={calcPath} ref={pathRef} />
                        )}
                    </defs>
                </svg>
                <svg style={{ position: 'absolute', height: 0, width: 0 }}>
                    <defs>
                        {/* Path definition */}
                        {processedPath && (
                            <path id={iconPathId} d={processedPath} />
                        )}
                        {/* Clip path */}
                        <clipPath id={clipPathId}>
                            <use href={`#${iconPathId}`} />
                        </clipPath>
                        {/* Base gradient */}
                        <linearGradient id={baseFillId} x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" style={{ stopColor: currentPartialColor, stopOpacity: 1 }} />
                            <stop offset="100%" style={{ stopColor: currentFillColor, stopOpacity: 1 }} />
                        </linearGradient>
                        {/* Partial fill gradients */}
                        {Array.from({ length: 10 }, (_, i) => {
                            const step = i + 1;
                            const strokePadding = parseFloat(strokeWidth) || 1;
                            const totalWidth = 100;
                            const availableWidth = totalWidth - (strokePadding * 2);
                            const unitWidth = availableWidth / 12;
                            let cutoffPercent;
                            if (step === 1) {
                                cutoffPercent = strokePadding + (unitWidth * 2);
                            } else if (step <= 9) {
                                cutoffPercent = strokePadding + (unitWidth * 2) + (unitWidth * (step - 1));
                            } else {
                                cutoffPercent = strokePadding + availableWidth;
                            }
                            return (
                                <linearGradient 
                                    key={`partial-${i}`}
                                    id={`partialFill-${step * 10}-${clientId}`} 
                                    xlinkHref={`#${baseFillId}`} 
                                    x1={`${cutoffPercent}%`}
                                    x2={`${cutoffPercent + 0.1}%`}
                                />
                            );
                        })}
                    </defs>
                </svg>
                {/* Icon Grid */}
                <Flex 
                    gap={iconGap}
                    align="center" 
                    justify={justifyContent === 'flex-start' ? 'start' : 
                            justifyContent === 'flex-end' ? 'end' : 
                            'center'}
                    wrap={true}
                >
                    {/* Render icons */}
                    {[...Array(displayRepeat)].map((_, i) => {
                        const fillState = getIconFillState(i);
                        const iconFillColor = fillState.type === 'empty' ? currentFillColor :
                                             fillState.type === 'full' ? currentPartialColor :
                                             `url(#partialFill-${Math.round(fillState.percentage / 10) * 10}-${clientId})`;
                        return (
                            <FlexItem key={i}>
                                <svg 
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox={viewBox || "0 0 40 40"}
                                    height={iconSize}
                                    style={{ display: 'block', overflow: 'visible' }}
                                    preserveAspectRatio="xMidYMid meet"
                                >
                                    <use 
                                        href={`#${iconPathId}`}
                                        fill={iconFillColor}
                                        fillRule="evenodd"
                                        {...(parseFloat(strokeWidth) > 0 && {
                                            stroke: currentStrokeColor,
                                            strokeWidth: parseFloat(strokeWidth)
                                        })}
                                        clipPath={`url(#${clipPathId})`}
                                    />
                                </svg>
                            </FlexItem>
                        );
                    })}
                    {displayAsText && (
                        <FlexItem className='easy-icon-display-text'>
                            {(() => {
                                try {
                                    return sprintf(displayFormat, displayPartialFill, displayRepeat);
                                } catch (e) {
                                    return <span>{__('Invalid display format', 'easy-architect')}</span>;
                                }
                            })()}
                        </FlexItem>
                    )}
                </Flex>
            </div>
        </>
    );
}
