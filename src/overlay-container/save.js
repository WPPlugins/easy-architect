import { useBlockProps, InnerBlocks } from '@wordpress/block-editor';

export default function save() {
    const blockProps = useBlockProps.save({
        style: {
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            pointerEvents: 'none'
        },
    });

    return (
        <div {...blockProps} >
            <InnerBlocks.Content />
        </div>
    );
}
