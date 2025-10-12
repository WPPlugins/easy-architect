import { __ } from '@wordpress/i18n';
import { 
    useBlockProps,
    useSettings,
    InspectorControls,
} from '@wordpress/block-editor';
import {
    PanelBody, 
    TextControl, 
    __experimentalGrid as Grid,
    __experimentalText as Text,
    Flex,
    FlexItem,
} from '@wordpress/components';
import { useState, useEffect } from '@wordpress/element';

import { extractCharacterMapFromFont } from './extract-character-map-from-font';
const { templateDirectoryUri } = EAAR_GLYPH_LOCALIZE;

// Converts relative theme font src links to absolute urls
const src2Url = (font) => {
    font.fontFace.map((fontFace) => {
        fontFace.src = fontFace.src.map((src) => {
            return src.replace('file:.', templateDirectoryUri);
        });
    });
    return font;
}

export default function Edit({ setAttributes, attributes }) {
    const {
        glyph,
        fontFamily,
        fontSize
    } = attributes;
    
    const [fontFamilies] = useSettings('typography.fontFamilies');
    const [font, setFont] = useState(null);
    const [characterMap, setCharacterMap] = useState(null);

    const getCharacterMap = async (fontUrl) => {
        const characterMap = await extractCharacterMapFromFont(fontUrl);
        setCharacterMap(Object.keys(characterMap));
    }

    useEffect(() => {
        if (!fontFamilies) {
            return;
        }

        let newFont = null;

        if (fontFamily === undefined) {
            if (font !== fontFamilies.theme[0]) {
                // convert all relative path from theme font src to font file url
                newFont = src2Url(fontFamilies.theme[0]);
            }
        } else {
            newFont = fontFamilies.theme.find(f => f.slug === fontFamily);
            if (newFont) {
                // convert all relative path from theme font src to font file url
                newFont = src2Url(newFont);
            } else {
                // custom font's already have a full qualified url at fontFace[].src
                newFont = fontFamilies.custom?.find(f => f.slug === fontFamily);
            }
        }

        if (newFont) {
            setFont(newFont);
            const src = newFont.fontFace[0].src;
            const srcUrl = Array.isArray(src) ? src[0] : src;
            getCharacterMap(srcUrl);
        }

    }, [fontFamily]);

    // omit unwanted styles for the glyph select
    const { lineHeight, letterSpacing, writingMode, ...validStyles } = attributes.style?.typography ?? {};

    const blockProps = useBlockProps();

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Pick a Glyph', 'easy-architect')}>

                    <Flex direction='column' justify='start'>
                        <Text>Font: {font?.fontFamily}</Text>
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
                                <Text>Hex: {glyph.charCodeAt(0).toString(16)}</Text>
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