// Wordpress Dependencies
import { __ } from '@wordpress/i18n';
import { useMemo, useCallback } from '@wordpress/element';
import {
    TextControl,
    SelectControl,
    AlignmentMatrixControl,
    __experimentalVStack as VStack,
    __experimentalToolsPanelItem as ToolsPanelItem,
} from '@wordpress/components';
import { decodeEntities } from '@wordpress/html-entities';

// Internal Dependencies
import { convertHtmlCaptionToDisplay } from '../../utils';

const SOURCE_OPTIONS = [
    { value: 'none', label: __('None', 'easy-architect')  },
    { value: 'caption', label: __('Image Caption', 'easy-architect') },
    { value: 'title', label: __('Image Title', 'easy-architect') },
    { value: 'alt', label: __('Image Alt', 'easy-architect') },
    { value: 'custom', label: __('Custom', 'easy-architect') },
];

/**
 * LightboxOptionsControl Component
 * 
 * Props:
 * - lightboxOptions: object | undefined (e.g. { showCaption: true, useAltAsCaption: false, captionAlignment: 'top left' })
 * - setLightboxOptions: function (object|undefined) => void
 * - imageData: object | undefined
 */
export default function LightboxOptionsControl({ lightboxOptions, setLightboxOptions, imageData }) {

    const {
        source = 'caption',
        customCaption = '',
        captionAlignment = 'bottom left',
    } = lightboxOptions || {};


    const textPreview = useMemo(() => {
        if (source === 'caption') {
            return decodeEntities(convertHtmlCaptionToDisplay(imageData?.caption?.rendered || ''));
        } else if (source === 'title') {
            return decodeEntities(convertHtmlCaptionToDisplay(imageData?.title?.rendered || ''));
        } else if (source === 'alt') {
            return imageData?.alt_text || '';
        }
        return '';
    }, [source, imageData?.caption?.rendered, imageData?.title?.rendered, imageData?.alt_text]);


    const getHelpText = () => {
        if (source === 'none') return undefined;
        
        if (source === 'custom') {
            return customCaption 
                ? `Preview: ${customCaption.substring(0, 50)}${customCaption.length > 50 ? '...' : ''}`
                : __('Enter custom caption below', 'easy-architect');
        }
        
        return textPreview 
            ? `Preview: ${textPreview.substring(0, 50)}${textPreview.length > 50 ? '...' : ''}`
            : __('No content available for this source', 'easy-architect');
    };


    const updateLightboxOption = useCallback((key, value) => {
        setLightboxOptions({ ...lightboxOptions, [key]: value });
    }, [lightboxOptions, setLightboxOptions]);

    return (
        <ToolsPanelItem
            hasValue={() => !!lightboxOptions}
            label={__('Lightbox', 'easy-architect')}
            onDeselect={() => setLightboxOptions(undefined)}
            onSelect={() => setLightboxOptions({ source: 'caption', customCaption: '', captionAlignment: 'bottom left' })}
            isShownByDefault={false}
        >
            <div style={{ fontSize: "11px", fontWeight: "500", textTransform: "uppercase", marginBottom: "8px" }}>Lightbox</div>

            <VStack spacing={ 4 }>
                <SelectControl
                    __next40pxDefaultSize
                    __nextHasNoMarginBottom
                    label={__('Caption Source', 'easy-architect')}
                    help={getHelpText()}
                    value={source}
                    options={SOURCE_OPTIONS}
                    onChange={(value) => updateLightboxOption('source', value)}
                />
                
                {source === 'custom' && (
                    <TextControl
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                        label={__('Caption Content', 'easy-architect')}
                        value={customCaption}
                        placeholder={__('Enter custom caption...', 'easy-architect')}
                        onChange={(value) => updateLightboxOption('customCaption', value)}
                    />
                )}
                
                {source !== 'none' && (
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <AlignmentMatrixControl
                            value={captionAlignment}
                            onChange={(value) => updateLightboxOption('captionAlignment', value)}
                            __nextHasNoMarginBottom
                        />
                    </div>
                )}
            </VStack>
        </ToolsPanelItem>
    );
}