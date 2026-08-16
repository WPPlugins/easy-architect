import { useBlockProps, InnerBlocks } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const { blendMode, opacity } = attributes;
    const blockProps = useBlockProps.save({
        style: {
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            pointerEvents: 'none',
            ...(blendMode && { mixBlendMode: blendMode }),
            ...(isFinite(opacity) && { opacity }),
        },
    });

    return (
        <div {...blockProps} >
            <InnerBlocks.Content />
        </div>
    );
}
