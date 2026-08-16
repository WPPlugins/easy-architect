/**
 * WordPress dependencies
 */
import { useBlockProps } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const { glyph } = attributes;
    return (
        <div {...useBlockProps.save()} >
            {glyph}
        </div>
    );
}