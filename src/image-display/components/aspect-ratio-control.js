import { __ } from '@wordpress/i18n';
import {
    Flex,
    FlexBlock,
    TextControl,
    __experimentalToolsPanelItem as ToolsPanelItem,
} from '@wordpress/components';

/**
 * AspectRatioControl Component
 * 
 * Props:
 * - aspectRatio: object | undefined (e.g. { w: 16, h: 9 })
 * - setAspectRatio: function (object|undefined) => void
 */
export default function AspectRatioControl({ aspectRatio, setAspectRatio }) {

    return (
        <ToolsPanelItem
            hasValue={() => !!aspectRatio}
            label={__('Aspect ratio', 'easy-architect')}
            onDeselect={() => setAspectRatio(undefined)}
            onSelect={() => setAspectRatio({ w: 16, h: 9 })}
            isShownByDefault={false}
        >
            <div style={{ fontSize: "11px", fontWeight: "500", textTransform: "uppercase", marginBottom: "8px" }}>Aspect Ratio</div>
            <Flex>
                <FlexBlock>
                    <TextControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Width', 'easy-architect')}
                        hideLabelFromVision={true}
                        type="number"
                        min={1}
                        value={aspectRatio?.w}
                        onChange={(val) => {
                            const w = Math.max(1, parseInt(val) || 1);
                            setAspectRatio({ w, h: aspectRatio.h });
                        }}
                    />
                </FlexBlock>
                <span style={{ fontSize: '1.5em', alignSelf: 'center', margin: '0 8px' }}>/</span>
                <FlexBlock>
                    <TextControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Height', 'easy-architect')}
                        hideLabelFromVision={true}
                        type="number"
                        min={1}
                        value={aspectRatio?.h}
                        onChange={(val) => {
                            const h = Math.max(1, parseInt(val) || 1);
                            setAspectRatio({ w: aspectRatio.w, h });
                        }}
                    />
                </FlexBlock>
            </Flex>
        </ToolsPanelItem>
    );
}