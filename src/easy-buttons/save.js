import { useInnerBlocksProps, useBlockProps } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const { showAfter } = attributes;
    const blockProps = useBlockProps.save();
    const innerBlocksProps = useInnerBlocksProps.save(blockProps);
    
    return <div {...innerBlocksProps} data-show-after={showAfter} />;
}