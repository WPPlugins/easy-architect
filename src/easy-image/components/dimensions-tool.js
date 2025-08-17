/**
 * WordPress dependencies
 */
import { useState } from '@wordpress/element';

/**
 * Internal dependencies
 */
import AspectRatioTool from './aspect-ratio-tool';
import ScaleTool from './scale-tool';
import WidthHeightTool from './width-height-tool';

// Renders controls to edit the dimensions of an image or container.
export default function DimensionsTool({
    panelId,
    value = {},
    onChange = () => {},
    aspectRatioOptions,
    defaultAspectRatio = 'auto',
    scaleOptions,
    defaultScale = 'fill',
    unitsOptions,
    tools = [ 'aspectRatio', 'widthHeight', 'scale' ],
}) {
    // Normalize values for easier logic
    const width = value.width === undefined || value.width === 'auto' ? null : value.width;
    const height = value.height === undefined || value.height === 'auto' ? null : value.height;
    const aspectRatio = value.aspectRatio === undefined || value.aspectRatio === 'auto' ? null : value.aspectRatio;
    const scale = value.scale === undefined || value.scale === 'fill' ? null : value.scale;

    // Internal state to restore previous values when fields are cleared
    const [lastScale, setLastScale] = useState(scale);
    const [lastAspectRatio, setLastAspectRatio] = useState(aspectRatio);

    // 'custom' is used to indicate both width and height are set
    const aspectRatioValue = width && height ? 'custom' : lastAspectRatio;
    const showScaleControl = aspectRatio || (width && height);

    return (
        <>
            {tools.includes('aspectRatio') && (
                <AspectRatioTool
                    panelId={panelId}
                    options={aspectRatioOptions}
                    defaultValue={defaultAspectRatio}
                    value={aspectRatioValue}
                    onChange={nextAspectRatio => {
                        const nextValue = { ...value };
                        nextAspectRatio = nextAspectRatio === 'auto' ? null : nextAspectRatio;
                        setLastAspectRatio(nextAspectRatio);

                        if (!nextAspectRatio) {
                            delete nextValue.aspectRatio;
                        } else {
                            nextValue.aspectRatio = nextAspectRatio;
                        }

                        // Auto-update scale
                        if (!nextAspectRatio) {
                            delete nextValue.scale;
                        } else if (lastScale) {
                            nextValue.scale = lastScale;
                        } else {
                            nextValue.scale = defaultScale;
                            setLastScale(defaultScale);
                        }

                        // Auto-update width and height
                        if (nextAspectRatio !== 'custom' && width && height) {
                            delete nextValue.height;
                        }

                        onChange(nextValue);
                    }}
                />
            )}
            {tools.includes('widthHeight') && (
                <WidthHeightTool
                    panelId={panelId}
                    units={unitsOptions}
                    value={{ width, height }}
                    onChange={({ width: nextWidth, height: nextHeight }) => {
                        const nextValue = { ...value };
                        nextWidth = nextWidth === 'auto' ? null : nextWidth;
                        nextHeight = nextHeight === 'auto' ? null : nextHeight;

                        if (!nextWidth) {
                            delete nextValue.width;
                        } else {
                            nextValue.width = nextWidth;
                        }

                        if (!nextHeight) {
                            delete nextValue.height;
                        } else {
                            nextValue.height = nextHeight;
                        }

                        // Auto-update aspectRatio
                        if (nextWidth && nextHeight) {
                            delete nextValue.aspectRatio;
                        } else if (lastAspectRatio) {
                            nextValue.aspectRatio = lastAspectRatio;
                        }

                        // Auto-update scale
                        if (!lastAspectRatio && !!nextWidth !== !!nextHeight) {
                            delete nextValue.scale;
                        } else if (lastScale) {
                            nextValue.scale = lastScale;
                        } else {
                            nextValue.scale = defaultScale;
                            setLastScale(defaultScale);
                        }

                        onChange(nextValue);
                    }}
                />
            )}
            {tools.includes('scale') && showScaleControl && (
                <ScaleTool
                    panelId={panelId}
                    options={scaleOptions}
                    defaultValue={defaultScale}
                    value={lastScale}
                    onChange={nextScale => {
                        const nextValue = { ...value };
                        nextScale = nextScale === 'fill' ? null : nextScale;
                        setLastScale(nextScale);

                        if (!nextScale) {
                            delete nextValue.scale;
                        } else {
                            nextValue.scale = nextScale;
                        }

                        onChange(nextValue);
                    }}
                />
            )}
        </>
    );
}
