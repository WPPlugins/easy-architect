/**
 * External dependencies
 */
import clsx from 'clsx';
import { __ } from '@wordpress/i18n';
import {
    BlockControls,
    __experimentalGetElementClassName,
} from '@wordpress/block-editor';
import { ToolbarButton } from '@wordpress/components';
import { RichText } from '@wordpress/block-editor';
import { createBlock, getDefaultBlockName } from '@wordpress/blocks';
import { caption as captionIcon } from '@wordpress/icons';

export default function Caption({
    caption,
    showCaption,
    setAttributes,
    insertBlocksAfter,
    readOnly,
    className,
}) {
    return (
        <>
            <BlockControls group="block">
                <ToolbarButton
                    onClick={ () => setAttributes({ showCaption: !showCaption }) }
                    icon={captionIcon}
                    isPressed={showCaption}
                    label={
                        showCaption
                            ? __( 'Remove caption', 'easy-architect' )
                            : __( 'Add caption', 'easy-architect' )
                    }
                />
            </BlockControls>
            {showCaption && (
                <RichText
                    identifier="caption"
                    tagName="figcaption"
                    className={clsx(
                        className,
                        __experimentalGetElementClassName('caption')
                    )}
                    aria-label={__('Caption text', 'easy-architect')}
                    placeholder={__( 'Add caption or leave empty to use image caption.', 'easy-architect' )}
                    value={caption}
                    onChange={ value => setAttributes({ caption: value }) }
                    inlineToolbar={false}
                    __unstableOnSplitAtEnd={() =>
                        insertBlocksAfter( createBlock( getDefaultBlockName() ) )
                    }
                    readOnly={readOnly}
                />
            )}
        </>
    );
}
