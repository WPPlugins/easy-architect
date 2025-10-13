import { __ } from '@wordpress/i18n';
import { 
    useBlockProps,
    useSettings,
    InspectorControls,
    store as blockEditorStore,
} from '@wordpress/block-editor';
import {
    PanelBody, 
    TextControl, 
    __experimentalGrid as Grid,
    __experimentalText as Text,
    Flex,
} from '@wordpress/components';
import { useState, useEffect } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { extractCharacterMapFromFont } from './extract-character-map-from-font';
const { templateDirectoryUri } = EAAR_GLYPH_LOCALIZE;

// Converts relative theme font src links to absolute urls
const src2Url = (font) => ({
    ...font,
    fontFace: font.fontFace?.map(face => ({
        ...face,
        src: face.src?.map(src => src.replace('file:.', templateDirectoryUri))
    })) || []
});

export default function Edit({ setAttributes, attributes }) {
    const {
        glyph,
        fontFamily,
        fontSize
    } = attributes;

    const [font, setFont] = useState(null);
    const [characterMap, setCharacterMap] = useState(null);

    // Get installed fonts theme and custom
    const [fontFamilies] = useSettings('typography.fontFamilies');

    // Get the default font slug (e.g., 'manrope')
    const defaultFontSlug = useSelect((select) => {
        const settings = select(blockEditorStore).getSettings() || {};
        const symbolKey = Object.getOwnPropertySymbols(settings).find(
            s => s.toString().includes('globalStylesDataKey')
        );
        const typography = symbolKey ? settings[symbolKey]?.typography : undefined;
        const fontVar = typography?.fontFamily; // "var(--wp--preset--font-family--manrope)"
        return fontVar?.match(/--font-family--([\w-]+)/)?.[1]; // -> 'manrope'
    }, []);

    const getCharacterMap = async (fontUrl, signal) => {
        const cmap = await extractCharacterMapFromFont(fontUrl);
        if (!signal.aborted) {
            setCharacterMap(Object.keys(cmap));
        }
    };

    useEffect(() => {
        const controller = new AbortController();

        // Fallback
        if (!fontFamily) {
            const defaultFontAvailable = fontFamilies?.theme?.find(f => f.slug === defaultFontSlug);
            if (!defaultFontAvailable) {
                import('./times-fallback-cm').then(({ TIMES_CHARACTER_MAP }) => {
                    setCharacterMap(TIMES_CHARACTER_MAP);
                    setFont({ name: 'Fallback font (Times)', fontFamily: 'Times, sans-serif' });
                });
                return;
            }
        }

        let newFont = null;

        if (fontFamilies) {
            const fontSlug = fontFamily || defaultFontSlug || null;
            newFont = fontFamilies.theme?.find(f => f.slug === fontSlug);
            if (newFont) {
                // convert all relative paths from theme font src to font file url
                newFont = src2Url(newFont);
            } else {
                // custom fonts already have fully qualified URLs
                newFont = fontFamilies.custom?.find(f => f.slug === fontSlug);
            }
        }

        if (newFont) {
            setFont(newFont);
            const src = newFont.fontFace?.[0]?.src;
            const srcUrl = Array.isArray(src) ? src[0] : src;
            if (srcUrl) getCharacterMap(srcUrl, controller.signal);
        }
        return () => controller.abort();
    }, [fontFamily, defaultFontSlug, fontFamilies]);

    // omit unwanted styles for the glyph select
    const { lineHeight, letterSpacing, writingMode, ...validStyles } = attributes.style?.typography ?? {};

    const blockProps = useBlockProps();

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Pick a Glyph', 'easy-architect')}>

                    <Flex direction='column' justify='start'>
                        <Text>
                            {__('Font:', 'easy-architect')} {font?.name || font?.fontFamily || __('(None active)', 'easy-architect')}
                        </Text>
                        <Grid columns={2}>
                            <TextControl
                                __next40pxDefaultSize
                                __nextHasNoMarginBottom
                                style={{
                                    "fontFamily": font?.fontFamily,
                                    "fontSize": "4em",
                                    "height": "1.5em",
                                    "textAlign": "center"
                                }}
                                readOnly
                                value={glyph}
                            />
                                <Text>{glyph ? 'U+' + glyph.charCodeAt(0).toString(16).padStart(4,'0').toUpperCase() : '-'}</Text>
                        </Grid>
                    </Flex>

                    <div style={{
                        "maxHeight": "256px",
                        "overflowY": "scroll"
                    }}>
                        <Grid
                            templateColumns='repeat(auto-fill, minmax(2ch, 1fr))'
                            gap={1}
                            className='easy-architect-easy-glyph--inspector-glyph-grid'
                            style={{
                                "fontFamily": font?.fontFamily,
                                "fontSize": fontSize || "20px",
                                "paddingRight": "1em",
                                ...validStyles
                            }}
                        >
                            {
                                characterMap &&
                                characterMap.map((keyCode) => {
                                    return (
                                        <span
                                            className='item'
                                            style={{"borderWidth": glyph === String.fromCharCode(keyCode) ? "1px" : undefined}}
                                            onClick={ (e) => setAttributes({ glyph: e.target.innerText }) }
                                        >
                                            { String.fromCharCode(keyCode) }
                                        </span>
                                    )
                                })}
                        </Grid>
                    </div>
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                {glyph}
            </div>

        </>
    );
}