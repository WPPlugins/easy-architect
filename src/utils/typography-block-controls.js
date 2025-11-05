// utils/typography-controls.js
import { __ } from '@wordpress/i18n';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarGroup, ToolbarButton } from '@wordpress/components';

export default function TypographyBlockControls({ 
    style, 
    setAttributes, 
    showBold = true, 
    showItalic = true,
    group = "inline" 
}) {
    // Helper to get current typography values
    const getCurrentTypography = () => ({
        fontWeight: style?.typography?.fontWeight || '400',
        fontStyle: style?.typography?.fontStyle || 'normal'
    });

    // Check if currently bold/italic
    const { fontWeight, fontStyle } = getCurrentTypography();
    const isBold = fontWeight === '700' || fontWeight === 'bold';
    const isItalic = fontStyle === 'italic';

    // Toggle bold function
    const toggleBold = () => {
        const newWeight = isBold ? '400' : '700';
        setAttributes({
            style: {
                ...style,
                typography: {
                    ...style?.typography,
                    fontWeight: newWeight
                }
            }
        });
    };

    // Toggle italic function  
    const toggleItalic = () => {
        const newStyle = isItalic ? 'normal' : 'italic';
        setAttributes({
            style: {
                ...style,
                typography: {
                    ...style?.typography,
                    fontStyle: newStyle
                }
            }
        });
    };

    return (
        <BlockControls group={group}>
            <ToolbarGroup>
                {showBold && (
                    <ToolbarButton
                        icon="editor-bold"
                        title={__('Bold', 'easy-architect')}
                        isActive={isBold}
                        onClick={toggleBold}
                    />
                )}
                {showItalic && (
                    <ToolbarButton
                        icon="editor-italic"
                        title={__('Italic', 'easy-architect')}
                        isActive={isItalic}
                        onClick={toggleItalic}
                    />
                )}
            </ToolbarGroup>
        </BlockControls>
    );
};